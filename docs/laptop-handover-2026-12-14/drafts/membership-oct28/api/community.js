import { timingSafeEqual } from 'node:crypto';
import { sameOrigin, apiFailure } from '../lib/report-store.mjs';
import { currentAccount, allow, entitlement } from '../lib/accounts.mjs';
import * as C from '../lib/community.mjs';
import { displayName, cleanUniversity, validateReport, validatePeerPrefs, validatePeerFeedback, STAGES, OUTCOMES, PROGRAMME_TYPES, FLAG_REASONS, PEER_RUBRIC, POINTS, weekStart } from '../lib/community-core.mjs';
import { FIRMS, DIVISIONS, MODES } from '../interview-practice-core.mjs';

// One endpoint for the community, so it adds a single serverless function.
// GET  ?view=me | feed&scope=club|all&before= | club | week | reports&firm= | report-firms | peers | peer&id=&k= | options
// GET  ?view=staff  with "Authorization: Bearer <staff key>"
// POST { action: join | profile | leave | club-join | club-leave | kudos | report | peer-create | peer-accept | peer-update | peer-cancel | peer-feedback | flag | block }
// POST { action: staff-review | staff-flag | staff-club | staff-challenge }  with the staff key
const staffOk = req => {
  const expected = process.env.ANALYTICS_KEY || process.env.PRACTITIONER_SUPPORT_KEY || '';
  const a = Buffer.from(String(req.headers.authorization || '').replace(/^Bearer /, '')), b = Buffer.from(expected);
  return !!expected && a.length === b.length && timingSafeEqual(a, b);
};
const NEED_JOIN = { error: 'Join the community first.', needJoin: true };

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const q = req.query || {};
    if (req.method === 'GET' && q.view === 'staff') {
      if (!staffOk(req)) return res.status(401).json({ error: 'Staff access required.' });
      return res.json(await C.staffQueue());
    }
    if (req.method === 'GET' && q.view === 'options') return res.json({ stages: STAGES, outcomes: OUTCOMES, programmes: PROGRAMME_TYPES, firms: Object.keys(FIRMS), divisions: DIVISIONS, modes: Object.fromEntries(Object.entries(MODES).map(([k, v]) => [k, v.label])), flagReasons: FLAG_REASONS, rubric: PEER_RUBRIC, points: POINTS });
    const account = await currentAccount(req);
    const me = account ? await C.getProfile(account.id) : null;
    const member = C.memberOk(me);

    if (req.method === 'GET') {
      if (q.view === 'report-firms') return res.json({ firms: await C.reportFirms() });
      if (q.view === 'reports') {
        const out = await C.firmReports(String(q.firm || ''), account ? account.id : null);
        if (!out) return res.status(404).json({ error: 'Choose a firm.' });
        return res.json({ ...out, signedIn: !!account, mine: account ? await C.myReports(account.id) : [] });
      }
      if (!account) return res.json({ signedIn: false });
      if (q.view === 'me' || !q.view) {
        const [streak, week, access] = await Promise.all([C.streakOf(account.id), C.pointsSince(account.id, weekStart()), entitlement(account.id)]);
        return res.json({ signedIn: true, joined: !!me, banned: !!(me && me.banned_at), paid: access.active,
          profile: member ? { name: me.display_name, university: me.university, visibility: me.visibility, club: me.club_id ? { id: me.club_id, name: me.club_name, university: me.club_university } : null } : null,
          streak, pointsThisWeek: week, reportsShared: (await C.myReports(account.id)).length, suggestedClub: member && me.club_id ? null : await C.suggestedClub(account.id) });
      }
      if (q.view === 'week') return res.json(await C.weekFor(account.id));
      if (q.view === 'peer-feedback') return res.json({ items: await C.peerFeedbackReceived(account.id) });
      if (!member) return res.status(403).json(NEED_JOIN);
      if (q.view === 'feed') return res.json({ items: await C.feed(me, q.scope === 'all' ? 'all' : 'club', q.before && !Number.isNaN(Date.parse(q.before)) ? new Date(q.before).toISOString() : null) });
      if (q.view === 'club') return res.json({ board: await C.clubBoard(me), challenges: await C.challengesFor(me) });
      if (q.view === 'peers') return res.json(await C.openPeers(me));
      if (q.view === 'peer') { const p = await C.getPeer(me, q.id, q.k); return p ? res.json(p) : res.status(404).json({ error: 'This peer mock isn’t available. It may have been taken or cancelled.' }); }
      return res.status(400).json({ error: 'Unknown view.' });
    }

    if (req.method !== 'POST') return res.status(405).end();
    if (!sameOrigin(req, res)) return;
    const body = req.body || {};
    const origin = new URL(process.env.APP_ORIGIN || `https://${req.headers.host}`).origin;

    if (String(body.action || '').startsWith('staff-')) {
      if (!staffOk(req)) return res.status(401).json({ error: 'Staff access required.' });
      if (body.action === 'staff-review') return res.json(await C.reviewReport(body.id, body));
      if (body.action === 'staff-flag') return res.json(await C.resolveFlag(body.id, ['dismiss', 'hide', 'ban'].includes(body.do) ? body.do : 'dismiss'));
      if (body.action === 'staff-club') { const out = await C.createClub(body); return res.status(out.error ? 400 : 200).json(out); }
      if (body.action === 'staff-challenge') { const out = await C.createChallenge(body); return res.status(out.error ? 400 : 200).json(out); }
      return res.status(400).json({ error: 'Unknown action.' });
    }

    if (!account) return res.status(401).json({ error: 'Sign in first.' });
    if (!await allow('community:' + account.id, 300)) return res.status(429).json({ error: 'Too many requests. Try again in an hour.' });
    const send = out => res.status(out && out.error ? 400 : 200).json(out);

    if (body.action === 'join' || body.action === 'profile') {
      const name = displayName(body.firstName, body.lastName);
      if (!name) return res.status(400).json({ error: 'Enter your first name (letters only).' });
      const out = await C.saveProfile(account.id, { displayName: name, university: cleanUniversity(body.university), visibility: body.visibility, adult: body.adult === true, guidelines: body.guidelines === true });
      if (!out.error && body.joinCode) { const j = await C.joinClub(account.id, body.joinCode); if (j.error) return res.json({ ...out, clubError: j.error }); out.profile = await C.getProfile(account.id); }
      return send(out);
    }
    // Interview reports don't need a community profile: anyone signed in can share one.
    if (body.action === 'report') {
      if (!await allow('report:' + account.id, 10)) return res.status(429).json({ error: 'That’s a lot of reports in an hour. Try again later.' });
      const v = validateReport(body);
      if (v.error) return res.status(400).json(v);
      return send(await C.submitReport(account.id, v.report));
    }
    if (!me) return res.status(403).json(NEED_JOIN);
    if (body.action === 'leave') { await C.leaveCommunity(account.id); return res.json({ success: true }); }
    if (!member) return res.status(403).json({ error: 'Your community access has been removed.' });
    if (body.action === 'club-join') return send(await C.joinClub(account.id, body.code));
    if (body.action === 'club-leave') { await C.leaveClub(account.id); return res.json({ success: true }); }
    if (body.action === 'kudos') return send(await C.giveKudos(me, body.id, body.on !== false));
    if (body.action === 'flag') return send(await C.flagContent(me, body));
    if (body.action === 'block') return send(await C.blockFrom(me, body));
    if (body.action === 'peer-create') {
      if (!await allow('peer-create:' + account.id, 6)) return res.status(429).json({ error: 'Try again in an hour.' });
      return send(await C.createPeer(me, validatePeerPrefs(body), { visibility: body.visibility, scheduledAt: body.scheduledAt }));
    }
    if (body.action === 'peer-accept') return send(await C.acceptPeer(me, body.id, body.k, validatePeerPrefs(body), origin));
    if (body.action === 'peer-update') return send(await C.updatePeer(me, body.id, { callUrl: body.callUrl, scheduledAt: body.scheduledAt }));
    if (body.action === 'peer-cancel') return send(await C.cancelPeer(me, body.id));
    if (body.action === 'peer-feedback') { const v = validatePeerFeedback(body); if (v.error) return res.status(400).json(v); return send(await C.peerFeedback(me, body.id, v.feedback)); }
    return res.status(400).json({ error: 'Unknown action.' });
  } catch (e) { return apiFailure(res, e); }
}
