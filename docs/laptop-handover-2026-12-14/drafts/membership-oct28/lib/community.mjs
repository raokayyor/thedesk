// The Desk · community: profiles, society clubs, the activity feed, kudos, streaks, challenges,
// interview reports (staff-approved) and peer mock interviews.
// Joining is 18+ only and opt-in. Practising alone never needs a community profile.
import { randomBytes } from 'node:crypto';
import { sql, hash } from './report-store.mjs';
import { initAccounts, entitlement, latestAssessment, emailConfigured } from './accounts.mjs';
import {
  VISIBILITY, POINTS, pointsOf, ukDay, streakFrom, weekStart, rank, challengeStandings, describeActivity, clusterQuestions,
  reportedForMode, weekAtFirms, peerQuestions, AGG_MIN, HEARD_BACK, STAGES, slug, cleanJoinCode
} from './community-core.mjs';
import { firmInfo } from '../interview-practice-core.mjs';

export const GUIDELINES_VERSION = 'community-v1';
let ready;
export function initCommunity() {
  return ready ??= (async () => {
    await initAccounts();
    const q = s => sql().query(s);
    await q(`CREATE TABLE IF NOT EXISTS desk_profiles (account_id text PRIMARY KEY, display_name text NOT NULL, university text NOT NULL DEFAULT '',
      club_id text, visibility text NOT NULL DEFAULT 'club', adult_confirmed_at timestamptz NOT NULL, guidelines_version text NOT NULL,
      banned_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now())`);
    await q(`CREATE TABLE IF NOT EXISTS desk_clubs (id text PRIMARY KEY, name text NOT NULL, university text NOT NULL DEFAULT '', join_code text UNIQUE NOT NULL,
      promo_code text, active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now())`);
    await q(`CREATE TABLE IF NOT EXISTS desk_activity (id bigserial PRIMARY KEY, account_id text NOT NULL, kind text NOT NULL, data jsonb NOT NULL DEFAULT '{}',
      dedupe text UNIQUE, hidden_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now())`);
    await q('CREATE INDEX IF NOT EXISTS desk_activity_recent ON desk_activity (updated_at DESC)');
    await q('CREATE INDEX IF NOT EXISTS desk_activity_account ON desk_activity (account_id, updated_at DESC)');
    await q(`CREATE TABLE IF NOT EXISTS desk_activity_days (account_id text NOT NULL, day date NOT NULL, points integer NOT NULL DEFAULT 0, PRIMARY KEY (account_id, day))`);
    await q(`CREATE TABLE IF NOT EXISTS desk_kudos (activity_id bigint NOT NULL, account_id text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (activity_id, account_id))`);
    await q(`CREATE TABLE IF NOT EXISTS desk_reports (id bigserial PRIMARY KEY, account_id text NOT NULL, firm text NOT NULL, division text NOT NULL DEFAULT '',
      programme text NOT NULL DEFAULT '', stage text NOT NULL, month text NOT NULL, outcome text NOT NULL, difficulty integer NOT NULL,
      questions jsonb NOT NULL DEFAULT '[]', tip text NOT NULL DEFAULT '', status text NOT NULL DEFAULT 'pending', verified boolean NOT NULL DEFAULT false,
      staff_note text, created_at timestamptz NOT NULL DEFAULT now(), reviewed_at timestamptz)`);
    await q('CREATE INDEX IF NOT EXISTS desk_reports_firm ON desk_reports (firm, status)');
    await q(`CREATE TABLE IF NOT EXISTS desk_challenges (id bigserial PRIMARY KEY, title text NOT NULL, club_ids jsonb NOT NULL DEFAULT '[]',
      starts_on date NOT NULL, ends_on date NOT NULL, created_at timestamptz NOT NULL DEFAULT now())`);
    await q(`CREATE TABLE IF NOT EXISTS desk_peer (id text PRIMARY KEY, host_id text NOT NULL, guest_id text, club_id text, visibility text NOT NULL,
      invite_hash text, host_prefs jsonb NOT NULL, guest_prefs jsonb, host_questions jsonb, guest_questions jsonb, scheduled_at timestamptz,
      call_url text, status text NOT NULL DEFAULT 'open', feedback_for_host jsonb, feedback_for_guest jsonb,
      created_at timestamptz NOT NULL DEFAULT now(), matched_at timestamptz, done_at timestamptz)`);
    await q('ALTER TABLE desk_peer ADD COLUMN IF NOT EXISTS invite_token text');
    await q(`CREATE TABLE IF NOT EXISTS desk_flags (id bigserial PRIMARY KEY, reporter_id text NOT NULL, target_kind text NOT NULL, target_id text NOT NULL,
      target_account text, reason text NOT NULL, note text NOT NULL DEFAULT '', status text NOT NULL DEFAULT 'open', created_at timestamptz NOT NULL DEFAULT now(), resolved_at timestamptz)`);
    await q(`CREATE TABLE IF NOT EXISTS desk_blocks (account_id text NOT NULL, blocked_id text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (account_id, blocked_id))`);
  })().catch(e => { ready = null; throw e; });
}
const one = async (s, p) => (await sql().query(s, p))[0] || null;

// ---------- Profiles and clubs ----------
export async function getProfile(accountId) {
  await initCommunity();
  return one(`SELECT p.*, c.name AS club_name, c.university AS club_university FROM desk_profiles p LEFT JOIN desk_clubs c ON c.id=p.club_id WHERE p.account_id=$1`, [accountId]);
}
export const memberOk = p => !!(p && !p.banned_at);
export async function saveProfile(accountId, { displayName, university, visibility, adult, guidelines }) {
  await initCommunity();
  const existing = await getProfile(accountId);
  if (existing && existing.banned_at) return { error: 'Your community access has been removed. Contact us if you think this is a mistake.' };
  if (!existing && (adult !== true || guidelines !== true)) return { error: 'To join, confirm you’re 18 or over and agree to the community guidelines.' };
  const vis = VISIBILITY.includes(visibility) ? visibility : 'club';
  await sql().query(`INSERT INTO desk_profiles(account_id, display_name, university, visibility, adult_confirmed_at, guidelines_version) VALUES($1,$2,$3,$4,now(),$5)
    ON CONFLICT(account_id) DO UPDATE SET display_name=EXCLUDED.display_name, university=EXCLUDED.university, visibility=EXCLUDED.visibility, updated_at=now()`,
    [accountId, displayName, university, vis, GUIDELINES_VERSION]);
  if (!existing) await recordActivity(accountId, 'joined', {}, 'joined:' + accountId, { points: false });
  return { profile: await getProfile(accountId) };
}
// Leaving deletes the profile, kudos given and the feed entries. Their own saved practice on My Desk is untouched.
export async function leaveCommunity(accountId) {
  await initCommunity();
  await sql().query('DELETE FROM desk_kudos WHERE account_id=$1 OR activity_id IN (SELECT id FROM desk_activity WHERE account_id=$1)', [accountId]);
  await sql().query(`UPDATE desk_activity SET hidden_at=now() WHERE account_id=$1`, [accountId]);
  await sql().query(`UPDATE desk_peer SET status='cancelled' WHERE status IN ('open','matched') AND (host_id=$1 OR guest_id=$1)`, [accountId]);
  await sql().query('DELETE FROM desk_profiles WHERE account_id=$1 AND banned_at IS NULL', [accountId]);
}
export async function joinClub(accountId, code) {
  await initCommunity();
  const c = cleanJoinCode(code); if (!c) return { error: 'Enter your society’s join code.' };
  const club = await one('SELECT * FROM desk_clubs WHERE (join_code=$1 OR upper(promo_code)=$1) AND active', [c]);
  if (!club) return { error: 'That code doesn’t match a society on The Desk. Check it with your society.' };
  await sql().query('UPDATE desk_profiles SET club_id=$2, updated_at=now() WHERE account_id=$1', [accountId, club.id]);
  return { club: { id: club.id, name: club.name, university: club.university } };
}
// A student who paid with their society's discount code is offered that society when they join.
export async function suggestedClub(accountId) {
  await initCommunity();
  const r = await one(`SELECT c.id, c.name, c.university, c.join_code FROM desk_account_assessments l JOIN desk_assessments d ON d.id=l.assessment_id
    JOIN desk_clubs c ON c.active AND c.promo_code IS NOT NULL AND upper(c.promo_code)=upper(d.promo_code) WHERE l.account_id=$1 ORDER BY d.paid_at DESC NULLS LAST LIMIT 1`, [accountId]).catch(() => null);
  return r ? { name: r.name, university: r.university, code: r.join_code } : null;
}
export async function leaveClub(accountId) { await initCommunity(); await sql().query('UPDATE desk_profiles SET club_id=NULL, updated_at=now() WHERE account_id=$1', [accountId]); }
export async function createClub({ name, university, joinCode, promoCode }) {
  await initCommunity();
  const n = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 80); if (n.length < 3) return { error: 'Name the society.' };
  const code = cleanJoinCode(joinCode) || cleanJoinCode(n.split(' ').map(w => w[0]).join('') + randomBytes(2).toString('hex'));
  const id = slug(n) + '-' + randomBytes(2).toString('hex');
  try { await sql().query('INSERT INTO desk_clubs(id, name, university, join_code, promo_code) VALUES($1,$2,$3,$4,$5)', [id, n, String(university || '').trim().slice(0, 80), code, cleanJoinCode(promoCode) || null]); }
  catch (e) { return { error: 'That join code is already used by another society.' }; }
  return { club: await one('SELECT * FROM desk_clubs WHERE id=$1', [id]) };
}
export async function listClubs() { await initCommunity(); return sql().query(`SELECT c.*, (SELECT count(*)::int FROM desk_profiles p WHERE p.club_id=c.id) AS members FROM desk_clubs c ORDER BY c.created_at DESC`); }

// ---------- Activity, streaks, points ----------
// Called whenever a student practises. Counts towards their own streak and points even if they never join the community;
// it only appears in a feed if they have joined and share their activity.
export async function recordActivity(accountId, kind, data = {}, dedupe = null, { points = true, feed = true } = {}) {
  try {
    await initCommunity();
    const day = ukDay();
    const pts = points ? pointsOf(kind, 1) : 0;
    if (!feed) { /* counts only */ }
    else if (dedupe) {
      await sql().query(`INSERT INTO desk_activity(account_id, kind, data, dedupe) VALUES($1,$2,$3::jsonb,$4)
        ON CONFLICT(dedupe) DO UPDATE SET data=desk_activity.data || jsonb_build_object('n', COALESCE((desk_activity.data->>'n')::int, 1) + 1), updated_at=now()`,
        [accountId, kind, JSON.stringify({ ...data, n: 1 }), dedupe]);
    } else await sql().query('INSERT INTO desk_activity(account_id, kind, data) VALUES($1,$2,$3::jsonb)', [accountId, kind, JSON.stringify(data)]);
    if (kind !== 'joined') await sql().query(`INSERT INTO desk_activity_days(account_id, day, points) VALUES($1,$2,$3) ON CONFLICT(account_id, day) DO UPDATE SET points=desk_activity_days.points+$3`, [accountId, day, pts]);
    // Milestone streaks go in the feed (7, 14, 30, 60, 100 days).
    if (kind !== 'joined' && kind !== 'streak') {
      const s = await streakOf(accountId);
      if ([7, 14, 30, 60, 100].includes(s.current) && s.doneToday) await sql().query(`INSERT INTO desk_activity(account_id, kind, data, dedupe) VALUES($1,'streak',$2::jsonb,$3) ON CONFLICT(dedupe) DO NOTHING`, [accountId, JSON.stringify({ n: s.current }), `streak:${accountId}:${s.current}:${weekStart()}`]);
    }
  } catch (e) { console.warn('activity not recorded', e.message); }
}
export async function streakOf(accountId) {
  await initCommunity();
  const rows = await sql().query(`SELECT to_char(day,'YYYY-MM-DD') AS d FROM desk_activity_days WHERE account_id=$1 AND day > current_date - 400`, [accountId]);
  return streakFrom(rows.map(r => r.d));
}
export async function pointsSince(accountId, since) {
  const r = await one('SELECT COALESCE(sum(points),0)::int AS p FROM desk_activity_days WHERE account_id=$1 AND day >= $2', [accountId, since]);
  return r ? r.p : 0;
}

// ---------- Feed ----------
async function blockedIds(accountId) {
  const rows = await sql().query('SELECT blocked_id AS id FROM desk_blocks WHERE account_id=$1 UNION SELECT account_id FROM desk_blocks WHERE blocked_id=$1', [accountId]);
  return rows.map(r => r.id);
}
// scope 'club': people in my society who share with their society or everyone. scope 'all': people who share with everyone.
export async function feed(me, scope, before) {
  await initCommunity();
  const blocks = await blockedIds(me.account_id);
  const params = [me.account_id, blocks];
  let where = `a.hidden_at IS NULL AND p.banned_at IS NULL AND a.updated_at >= p.created_at AND NOT (a.account_id = ANY($2::text[]))`;
  if (scope === 'club') { if (!me.club_id) return []; params.push(me.club_id); where += ` AND p.club_id=$${params.length} AND (p.visibility IN ('club','all') OR a.account_id=$1)`; }
  else where += ` AND (p.visibility='all' OR a.account_id=$1)`;
  if (before) { params.push(before); where += ` AND a.updated_at < $${params.length}`; }
  const rows = await sql().query(`SELECT a.id, a.kind, a.data, a.updated_at, a.account_id=$1 AS mine, p.display_name, p.university, c.name AS club_name,
      (SELECT count(*)::int FROM desk_kudos k WHERE k.activity_id=a.id) AS kudos,
      EXISTS(SELECT 1 FROM desk_kudos k WHERE k.activity_id=a.id AND k.account_id=$1) AS kudosed
    FROM desk_activity a JOIN desk_profiles p ON p.account_id=a.account_id LEFT JOIN desk_clubs c ON c.id=p.club_id
    WHERE ${where} ORDER BY a.updated_at DESC LIMIT 30`, params);
  return rows.map(r => ({ id: String(r.id), name: r.display_name, university: r.university, club: r.club_name || '', text: describeActivity(r.kind, r.data), kind: r.kind, at: r.updated_at, kudos: r.kudos, kudosed: r.kudosed, mine: r.mine }));
}
// Kudos only on activity the student can actually see.
export async function giveKudos(me, activityId, on = true) {
  await initCommunity();
  const id = String(activityId || ''); if (!/^\d{1,18}$/.test(id)) return { error: 'Not found.' };
  const a = await one(`SELECT a.account_id, p.club_id, p.visibility FROM desk_activity a JOIN desk_profiles p ON p.account_id=a.account_id WHERE a.id=$1 AND a.hidden_at IS NULL AND p.banned_at IS NULL`, [id]);
  if (!a || a.account_id === me.account_id) return { error: 'Not found.' };
  const visible = a.visibility === 'all' || (a.visibility === 'club' && a.club_id && a.club_id === me.club_id);
  if (!visible || (await blockedIds(me.account_id)).includes(a.account_id)) return { error: 'Not found.' };
  if (on) await sql().query('INSERT INTO desk_kudos(activity_id, account_id) VALUES($1,$2) ON CONFLICT DO NOTHING', [id, me.account_id]);
  else await sql().query('DELETE FROM desk_kudos WHERE activity_id=$1 AND account_id=$2', [id, me.account_id]);
  return { kudos: (await one('SELECT count(*)::int AS n FROM desk_kudos WHERE activity_id=$1', [id])).n };
}

// ---------- Society leaderboard and challenges ----------
export async function clubBoard(me) {
  await initCommunity();
  if (!me.club_id) return null;
  const since = weekStart();
  const rows = await sql().query(`SELECT p.account_id, p.display_name, COALESCE(sum(d.points) FILTER (WHERE d.day >= $2),0)::int AS points
    FROM desk_profiles p LEFT JOIN desk_activity_days d ON d.account_id=p.account_id
    WHERE p.club_id=$1 AND p.banned_at IS NULL AND (p.visibility <> 'none' OR p.account_id=$3) GROUP BY p.account_id, p.display_name`, [me.club_id, since, me.account_id]);
  const withStreaks = await Promise.all(rows.map(async r => ({ key: r.account_id, name: r.display_name, points: r.points, streak: (await streakOf(r.account_id)).current, me: r.account_id === me.account_id })));
  const ranked = rank(withStreaks);
  const members = (await one('SELECT count(*)::int AS n FROM desk_profiles WHERE club_id=$1 AND banned_at IS NULL', [me.club_id])).n;
  const mine = ranked.find(r => r.me);
  return { members, since, top: ranked.slice(0, 10).map(({ key, ...r }) => r), me: mine ? { rank: mine.rank, points: mine.points } : { rank: null, points: 0 } };
}
export async function challengesFor(me) {
  await initCommunity();
  const rows = await sql().query(`SELECT * FROM desk_challenges WHERE ends_on >= current_date - 7 ORDER BY starts_on DESC LIMIT 10`);
  const out = [];
  for (const c of rows) {
    const ids = Array.isArray(c.club_ids) ? c.club_ids : [];
    if (ids.length && (!me.club_id || !ids.includes(me.club_id))) continue;
    const clubs = await sql().query(`SELECT c.id, c.name, c.university, count(DISTINCT p.account_id)::int AS members, COALESCE(sum(d.points),0)::int AS points
      FROM desk_clubs c LEFT JOIN desk_profiles p ON p.club_id=c.id AND p.banned_at IS NULL
      LEFT JOIN desk_activity_days d ON d.account_id=p.account_id AND d.day BETWEEN $2 AND $3
      WHERE ${ids.length ? 'c.id = ANY($1::text[])' : 'c.active AND $1::text[] IS NOT NULL'} GROUP BY c.id, c.name, c.university`, [ids, c.starts_on, c.ends_on]);
    out.push({ id: String(c.id), title: c.title, starts: c.starts_on, ends: c.ends_on, standings: challengeStandings(clubs).map(x => ({ name: x.name, university: x.university, members: x.members, perMember: x.perMember, mine: x.id === me.club_id })) });
  }
  return out;
}
export async function createChallenge({ title, clubIds, startsOn, endsOn }) {
  await initCommunity();
  const t = String(title || '').replace(/\s+/g, ' ').trim().slice(0, 100); if (t.length < 3) return { error: 'Give the challenge a title.' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startsOn || '') || !/^\d{4}-\d{2}-\d{2}$/.test(endsOn || '') || endsOn < startsOn) return { error: 'Choose start and end dates.' };
  const ids = (Array.isArray(clubIds) ? clubIds : []).map(String).slice(0, 20);
  const r = await one('INSERT INTO desk_challenges(title, club_ids, starts_on, ends_on) VALUES($1,$2::jsonb,$3,$4) RETURNING id', [t, JSON.stringify(ids), startsOn, endsOn]);
  return { id: String(r.id) };
}

// ---------- Interview reports ----------
export async function submitReport(accountId, report) {
  await initCommunity();
  const r = await one(`INSERT INTO desk_reports(account_id, firm, division, programme, stage, month, outcome, difficulty, questions, tip) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10) RETURNING id`,
    [accountId, report.firm, report.division, report.programme, report.stage, report.month, report.outcome, report.difficulty, JSON.stringify(report.questions), report.tip]);
  // Counts for points and streak, but never appears in the feed: it would show where they applied.
  await recordActivity(accountId, 'report', {}, null, { feed: false });
  return { id: String(r.id) };
}
export async function myReports(accountId) {
  await initCommunity();
  return sql().query(`SELECT id::text, firm, stage, month, status, created_at FROM desk_reports WHERE account_id=$1 ORDER BY created_at DESC LIMIT 50`, [accountId]);
}
export async function hasContributed(accountId) {
  await initCommunity();
  return !!await one(`SELECT 1 FROM desk_reports WHERE account_id=$1 AND status <> 'rejected' LIMIT 1`, [accountId]);
}
let clusterCache = null;
async function approvedRows(firm) {
  await initCommunity();
  const rows = await sql().query(`SELECT id, account_id, firm, stage, month, questions, verified FROM desk_reports WHERE status='approved' AND ($1::text IS NULL OR firm=$1) AND month >= to_char(now() - interval '13 months','YYYY-MM')`, [firm || null]);
  return rows.flatMap(r => (r.questions || []).map(q => ({ reportId: r.id, accountId: r.account_id, firm: r.firm, stage: r.stage, month: r.month, text: q.text, type: q.type, verified: r.verified })));
}
export async function clustersFor(firm) {
  const f = firmInfo(firm); if (!f) return [];
  if (clusterCache && clusterCache.firm === f.name && Date.now() - clusterCache.at < 60000) return clusterCache.data;
  const data = clusterQuestions(await approvedRows(f.name));
  clusterCache = { firm: f.name, at: Date.now(), data };
  return data;
}
export const resetClusterCache = () => { clusterCache = null; };
export async function reportedQuestions(firm, mode) {
  try { return reportedForMode(await clustersFor(firm), firm, mode); } catch (e) { console.warn('reported questions unavailable', e.message); return []; }
}
// Commercial questions reported across all firms in the last 3 months, for the market drill.
export async function reportedCommercial() {
  try {
    await initCommunity();
    const rows = (await approvedRows(null)).filter(r => r.type === 'commercial' && r.month >= new Date(Date.now() - 95 * 86400000).toISOString().slice(0, 7));
    return clusterQuestions(rows).filter(c => c.live).slice(0, 6).map((c, i) => ({ id: 'r' + i + '-' + hash(c.firm + c.text).slice(0, 10), q: c.text, firm: c.firm, reporters: c.reporters }));
  } catch (e) { return []; }
}
// Firm page: live questions (all of them for Full Cycle or anyone who has shared a report; one otherwise), stages, outcomes, tips.
export async function firmReports(firm, accountId) {
  await initCommunity();
  const f = firmInfo(firm); if (!f) return null;
  const clusters = await clustersFor(f.name);
  const live = clusters.filter(c => c.live);
  const reports = await sql().query(`SELECT stage, outcome, difficulty, tip, month, programme FROM desk_reports WHERE status='approved' AND firm=$1 AND month >= to_char(now() - interval '13 months','YYYY-MM') ORDER BY month DESC`, [f.name]);
  const byStage = {}; reports.forEach(r => { byStage[r.stage] = (byStage[r.stage] || 0) + 1; });
  const outcomes = {}; reports.forEach(r => { if (r.outcome !== 'Prefer not to say') outcomes[r.outcome] = (outcomes[r.outcome] || 0) + 1; });
  const full = accountId ? ((await entitlement(accountId)).active || await hasContributed(accountId)) : false;
  const diff = reports.length ? Math.round(reports.reduce((a, r) => a + r.difficulty, 0) / reports.length * 10) / 10 : null;
  return {
    firm: f.name, reports: reports.length, full, lockedCount: full ? 0 : Math.max(0, live.length - 1),
    questions: (full ? live : live.slice(0, 1)).map(c => ({ text: c.text, type: c.type, reporters: c.reporters, stages: c.stages, lastMonth: c.lastMonth })),
    pending: clusters.filter(c => !c.live).length,
    stages: STAGES.map(s => ({ stage: s, n: byStage[s] || 0 })).filter(s => s.n),
    outcomes: reports.length >= AGG_MIN ? outcomes : null, difficulty: reports.length >= AGG_MIN ? diff : null,
    tips: full ? reports.filter(r => r.tip).slice(0, 12).map(r => ({ stage: r.stage, month: r.month, tip: r.tip })) : reports.filter(r => r.tip).slice(0, 1).map(r => ({ stage: r.stage, month: r.month, tip: r.tip }))
  };
}
export async function reportFirms() {
  await initCommunity();
  return sql().query(`SELECT firm, count(*)::int AS n FROM desk_reports WHERE status='approved' AND month >= to_char(now() - interval '13 months','YYYY-MM') GROUP BY firm ORDER BY n DESC, firm`);
}
export async function firmStats(firms) {
  await initCommunity();
  const rows = await sql().query(`SELECT firm, stage, outcome, created_at > now() - interval '14 days' AS recent FROM desk_reports
    WHERE status='approved' AND created_at > now() - interval '31 days' AND ($1::text[] IS NULL OR firm = ANY($1::text[]))`, [firms && firms.length ? firms : null]);
  const out = {};
  for (const r of rows) { const s = out[r.firm] ||= { byStage: {}, heardBack14: 0 }; s.byStage[r.stage] = (s.byStage[r.stage] || 0) + 1; if (r.recent && HEARD_BACK.includes(r.outcome)) s.heardBack14++; }
  return out;
}
export async function weekFor(accountId) {
  const { loadProgrammes } = await import('./programmes.mjs');
  const { getPrefs, matchFirm } = await import('./alerts.mjs');
  const data = await loadProgrammes(); const all = [...new Set(data.programmes.map(p => p.firm))];
  const prefs = await getPrefs(accountId).catch(() => null);
  let firms = prefs && prefs.firms && prefs.firms.length ? prefs.firms : [];
  if (!firms.length) { const a = await latestAssessment(accountId); const f = matchFirm(a?.input?.profile?.targetFirm, all); if (f) firms = [f]; }
  const reportFirmsList = firms.map(f => firmInfo(f)?.name || f);
  const stats = await firmStats(reportFirmsList);
  return { firms, items: weekAtFirms(data.programmes, firms, stats), checked: data.checked };
}

// ---------- Staff moderation ----------
export async function staffQueue() {
  await initCommunity();
  const reports = await sql().query(`SELECT r.id::text, r.firm, r.division, r.programme, r.stage, r.month, r.outcome, r.difficulty, r.questions, r.tip, r.created_at, a.email
    FROM desk_reports r JOIN desk_accounts a ON a.id=r.account_id WHERE r.status='pending' ORDER BY r.created_at LIMIT 100`);
  const flags = await sql().query(`SELECT f.id::text, f.target_kind, f.target_id, f.reason, f.note, f.created_at, r.email AS reporter, t.email AS target_email, p.display_name AS target_name
    FROM desk_flags f JOIN desk_accounts r ON r.id=f.reporter_id LEFT JOIN desk_accounts t ON t.id=f.target_account LEFT JOIN desk_profiles p ON p.account_id=f.target_account
    WHERE f.status='open' ORDER BY f.created_at LIMIT 100`);
  const counts = await one(`SELECT (SELECT count(*)::int FROM desk_profiles) AS members, (SELECT count(*)::int FROM desk_reports WHERE status='approved') AS approved,
    (SELECT count(*)::int FROM desk_peer WHERE status='done') AS peers_done, (SELECT count(*)::int FROM desk_profiles WHERE banned_at IS NOT NULL) AS banned`);
  return { reports, flags, counts, clubs: await listClubs() };
}
// Staff approve (optionally rewording questions to paraphrase them) or reject a report.
export async function reviewReport(id, { status, questions, tip, verified, note }) {
  await initCommunity();
  if (!['approved', 'rejected'].includes(status)) return { error: 'Choose approve or reject.' };
  const r = await one('SELECT * FROM desk_reports WHERE id=$1', [String(id)]); if (!r) return { error: 'Not found.' };
  const { scrubText, guessType, REPORT_QTYPES } = await import('./community-core.mjs');
  const qs = Array.isArray(questions) ? questions.map(q => ({ text: scrubText(q && q.text, 300), type: REPORT_QTYPES.includes(q && q.type) ? q.type : guessType(q && q.text) })).filter(q => q.text.length >= 10).slice(0, 8) : r.questions;
  await sql().query(`UPDATE desk_reports SET status=$2, questions=$3::jsonb, tip=$4, verified=$5, staff_note=$6, reviewed_at=now() WHERE id=$1`,
    [r.id, status, JSON.stringify(qs), typeof tip === 'string' ? scrubText(tip, 400) : r.tip, verified === true, String(note || '').slice(0, 300)]);
  resetClusterCache();
  return { success: true };
}
export async function flagContent(me, { kind, id, reason, note }) {
  await initCommunity();
  const { FLAG_REASONS, scrubText } = await import('./community-core.mjs');
  if (!FLAG_REASONS.includes(reason)) return { error: 'Choose a reason.' };
  let target = null;
  if (kind === 'activity' && /^\d{1,18}$/.test(String(id))) target = (await one('SELECT account_id FROM desk_activity WHERE id=$1', [String(id)]))?.account_id;
  else if (kind === 'peer') { const p = await one('SELECT host_id, guest_id FROM desk_peer WHERE id=$1', [String(id)]); if (p && (p.host_id === me.account_id || p.guest_id === me.account_id)) target = p.host_id === me.account_id ? p.guest_id : p.host_id; else if (p && p.status === 'open') target = p.host_id; }
  else return { error: 'Not found.' };
  if (!target || target === me.account_id) return { error: 'Not found.' };
  await sql().query('INSERT INTO desk_flags(reporter_id, target_kind, target_id, target_account, reason, note) VALUES($1,$2,$3,$4,$5,$6)', [me.account_id, kind, String(id), target, reason, scrubText(note, 300)]);
  notifyStaff(`Community report: ${reason}`, `A student reported ${kind} ${id} for "${reason}". Review it in the community admin page.`).catch(() => { });
  return { success: true };
}
export async function blockFrom(me, { kind, id }) {
  await initCommunity();
  let target = null;
  if (kind === 'activity' && /^\d{1,18}$/.test(String(id))) target = (await one('SELECT account_id FROM desk_activity WHERE id=$1', [String(id)]))?.account_id;
  else if (kind === 'peer') { const p = await one('SELECT host_id, guest_id FROM desk_peer WHERE id=$1', [String(id)]); if (p) target = p.host_id === me.account_id ? p.guest_id : p.host_id; }
  if (!target || target === me.account_id) return { error: 'Not found.' };
  await sql().query('INSERT INTO desk_blocks(account_id, blocked_id) VALUES($1,$2) ON CONFLICT DO NOTHING', [me.account_id, target]);
  await sql().query(`UPDATE desk_peer SET status='cancelled' WHERE status IN ('open','matched') AND ((host_id=$1 AND guest_id=$2) OR (host_id=$2 AND guest_id=$1))`, [me.account_id, target]);
  return { success: true };
}
export async function resolveFlag(id, action) {
  await initCommunity();
  const f = await one('SELECT * FROM desk_flags WHERE id=$1', [String(id)]); if (!f) return { error: 'Not found.' };
  if (action === 'hide' && f.target_kind === 'activity') await sql().query('UPDATE desk_activity SET hidden_at=now() WHERE id=$1', [f.target_id]);
  if (action === 'ban' && f.target_account) {
    await sql().query('UPDATE desk_profiles SET banned_at=now() WHERE account_id=$1', [f.target_account]);
    await sql().query('UPDATE desk_activity SET hidden_at=now() WHERE account_id=$1', [f.target_account]);
    await sql().query(`UPDATE desk_peer SET status='cancelled' WHERE status IN ('open','matched') AND (host_id=$1 OR guest_id=$1)`, [f.target_account]);
  }
  await sql().query(`UPDATE desk_flags SET status=$2, resolved_at=now() WHERE id=$1`, [f.id, action === 'dismiss' ? 'dismissed' : 'actioned']);
  return { success: true };
}
async function notifyStaff(subject, text) {
  const to = process.env.STAFF_EMAIL; if (!to || !emailConfigured()) return;
  const { sendEmail } = await import('./email.mjs');
  await sendEmail({ to, subject, text, html: `<p>${text.replace(/[<>&]/g, '')}</p>` });
}

// ---------- Peer mocks ----------
const peerOut = (p, me, names) => {
  const host = p.host_id === me.account_id;
  return {
    id: p.id, status: p.status, role: host ? 'host' : p.guest_id === me.account_id ? 'guest' : 'viewer', visibility: p.visibility,
    host: { name: names[p.host_id]?.display_name || 'A student', university: names[p.host_id]?.university || '', prefs: p.host_prefs },
    guest: p.guest_id ? { name: names[p.guest_id]?.display_name || 'A student', university: names[p.guest_id]?.university || '', prefs: p.guest_prefs } : null,
    scheduledAt: p.scheduled_at, createdAt: p.created_at, invite: host && p.status === 'open' ? p.invite_token || null : null,
    // Only the two people in the mock see the call link, the question sets and the feedback.
    ...(p.host_id === me.account_id || p.guest_id === me.account_id ? {
      callUrl: p.call_url || '',
      // You see the questions you'll ASK (your partner's set), never the ones you'll be asked.
      questionsToAsk: host ? p.guest_questions : p.host_questions,
      feedbackReceived: host ? p.feedback_for_host : p.feedback_for_guest,
      feedbackGiven: !!(host ? p.feedback_for_guest : p.feedback_for_host)
    } : {})
  };
};
async function namesFor(ids) {
  const list = [...new Set(ids.filter(Boolean))]; if (!list.length) return {};
  const rows = await sql().query('SELECT account_id, display_name, university FROM desk_profiles WHERE account_id = ANY($1::text[])', [list]);
  return Object.fromEntries(rows.map(r => [r.account_id, r]));
}
export async function createPeer(me, prefs, { visibility = 'club', scheduledAt = null } = {}) {
  await initCommunity();
  const vis = ['club', 'all', 'invite'].includes(visibility) ? visibility : 'club';
  if (vis === 'club' && !me.club_id) return { error: 'Join your society first, or share the mock with everyone or a friend.' };
  const open = await one(`SELECT count(*)::int AS n FROM desk_peer WHERE host_id=$1 AND status IN ('open','matched')`, [me.account_id]);
  if (open.n >= 3) return { error: 'You already have 3 peer mocks open. Finish or cancel one first.' };
  const when = scheduledAt && !Number.isNaN(Date.parse(scheduledAt)) && Date.parse(scheduledAt) > Date.now() - 3600000 && Date.parse(scheduledAt) < Date.now() + 60 * 86400000 ? new Date(scheduledAt).toISOString() : null;
  const id = randomBytes(9).toString('base64url');
  const invite = vis === 'invite' ? randomBytes(18).toString('base64url') : null;
  await sql().query(`INSERT INTO desk_peer(id, host_id, club_id, visibility, invite_hash, invite_token, host_prefs, scheduled_at) VALUES($1,$2,$3,$4,$5,$6,$7::jsonb,$8)`,
    [id, me.account_id, me.club_id || null, vis, invite ? hash(invite) : null, invite, JSON.stringify(prefs), when]);
  return { id, invite };
}
export async function openPeers(me) {
  await initCommunity();
  const blocks = await blockedIds(me.account_id);
  const rows = await sql().query(`SELECT p.* FROM desk_peer p JOIN desk_profiles h ON h.account_id=p.host_id AND h.banned_at IS NULL
    WHERE p.status='open' AND p.host_id <> $1 AND NOT (p.host_id = ANY($2::text[])) AND (p.visibility='all' OR (p.visibility='club' AND p.club_id IS NOT NULL AND p.club_id=$3))
      AND (p.scheduled_at IS NULL OR p.scheduled_at > now() - interval '1 hour') ORDER BY COALESCE(p.scheduled_at, p.created_at) LIMIT 30`, [me.account_id, blocks, me.club_id || '']);
  const mine = await sql().query(`SELECT * FROM desk_peer WHERE (host_id=$1 OR guest_id=$1) AND status IN ('open','matched','done') ORDER BY created_at DESC LIMIT 20`, [me.account_id]);
  const names = await namesFor([...rows, ...mine].flatMap(p => [p.host_id, p.guest_id]));
  return { open: rows.map(p => peerOut(p, me, names)), mine: mine.map(p => peerOut(p, me, names)) };
}
export async function getPeer(me, id, invite) {
  await initCommunity();
  const p = await one('SELECT * FROM desk_peer WHERE id=$1', [String(id || '')]); if (!p) return null;
  const inMock = p.host_id === me.account_id || p.guest_id === me.account_id;
  const canJoin = p.status === 'open' && !inMock && ((p.visibility === 'all') || (p.visibility === 'club' && p.club_id && p.club_id === me.club_id) || (p.visibility === 'invite' && invite && hash(String(invite)) === p.invite_hash));
  if (!inMock && !canJoin) return null;
  if (!inMock && (await blockedIds(me.account_id)).includes(p.host_id)) return null;
  const names = await namesFor([p.host_id, p.guest_id]);
  return { ...peerOut(p, me, names), canJoin };
}
export async function acceptPeer(me, id, invite, prefs, origin) {
  await initCommunity();
  const view = await getPeer(me, id, invite);
  if (!view || !view.canJoin) return { error: 'This peer mock isn’t available any more.' };
  const p = await one('SELECT * FROM desk_peer WHERE id=$1', [String(id)]);
  const seed = parseInt(hash(p.id).slice(0, 6), 16);
  // Reported questions for the firm from any stage: peers get the widest useful set.
  const anyStage = async firm => firm ? (await clustersFor(firm).catch(() => [])).filter(c => c.live && c.type !== 'opening') : [];
  const hostQ = peerQuestions(p.host_prefs, await anyStage(p.host_prefs.firm), seed);
  const guestQ = peerQuestions(prefs, await anyStage(prefs.firm), seed + 1);
  const rows = await sql().query(`UPDATE desk_peer SET guest_id=$2, guest_prefs=$3::jsonb, host_questions=$4::jsonb, guest_questions=$5::jsonb, status='matched', matched_at=now()
    WHERE id=$1 AND status='open' RETURNING id`, [p.id, me.account_id, JSON.stringify(prefs), JSON.stringify(hostQ), JSON.stringify(guestQ)]);
  if (!rows.length) return { error: 'Someone else has just paired up for this one.' };
  // Tell the host (if email is switched on). No personal details beyond the partner's display name.
  try {
    const host = await one('SELECT email FROM desk_accounts WHERE id=$1', [p.host_id]);
    if (host && emailConfigured()) {
      const { sendEmail, emailLayout } = await import('./email.mjs');
      const link = `${origin}/peer.html?id=${encodeURIComponent(p.id)}`;
      await sendEmail({ to: host.email, subject: 'Someone paired up for your peer mock interview', text: `${me.display_name} has paired up for your peer mock on The Desk. Add a video-call link and agree a time: ${link}`, html: emailLayout(`<p><b>${me.display_name.replace(/[<>&]/g, '')}</b> has paired up for your peer mock interview.</p><p><a href="${link}" style="color:#a8360a;font-weight:700">Open your peer mock</a> to add a video-call link and agree a time.</p>`) });
    }
  } catch (e) { console.warn('peer email not sent', e.message); }
  return { success: true };
}
export async function updatePeer(me, id, { callUrl, scheduledAt }) {
  await initCommunity();
  const p = await one('SELECT * FROM desk_peer WHERE id=$1 AND (host_id=$2 OR guest_id=$2)', [String(id), me.account_id]);
  if (!p || !['open', 'matched'].includes(p.status)) return { error: 'Not found.' };
  const { validCallUrl } = await import('./community-core.mjs');
  let url = p.call_url;
  if (callUrl !== undefined) { const v = validCallUrl(callUrl); if (v === null) return { error: 'Use a Google Meet, Microsoft Teams, Zoom or Whereby link.' }; url = v; }
  let when = p.scheduled_at;
  if (scheduledAt !== undefined) when = scheduledAt && !Number.isNaN(Date.parse(scheduledAt)) ? new Date(scheduledAt).toISOString() : null;
  await sql().query('UPDATE desk_peer SET call_url=$2, scheduled_at=$3 WHERE id=$1', [p.id, url || null, when]);
  return { success: true };
}
export async function cancelPeer(me, id) {
  await initCommunity();
  const rows = await sql().query(`UPDATE desk_peer SET status='cancelled' WHERE id=$1 AND (host_id=$2 OR guest_id=$2) AND status IN ('open','matched') RETURNING id`, [String(id), me.account_id]);
  return rows.length ? { success: true } : { error: 'Not found.' };
}
// Each side scores the other. When both have, the mock is done and counts in the feed for both.
export async function peerFeedback(me, id, feedback) {
  await initCommunity();
  const p = await one(`SELECT * FROM desk_peer WHERE id=$1 AND (host_id=$2 OR guest_id=$2) AND status IN ('matched','done')`, [String(id), me.account_id]);
  if (!p) return { error: 'Not found.' };
  const host = p.host_id === me.account_id;
  const col = host ? 'feedback_for_guest' : 'feedback_for_host';
  if (p[col]) return { error: 'You’ve already sent your feedback for this mock.' };
  await sql().query(`UPDATE desk_peer SET ${col}=$2::jsonb WHERE id=$1`, [p.id, JSON.stringify({ ...feedback, at: new Date().toISOString() })]);
  const after = await one('SELECT * FROM desk_peer WHERE id=$1', [p.id]);
  if (after.feedback_for_guest && after.feedback_for_host && after.status !== 'done') {
    await sql().query(`UPDATE desk_peer SET status='done', done_at=now() WHERE id=$1`, [p.id]);
    const names = await namesFor([p.host_id, p.guest_id]);
    await recordActivity(p.host_id, 'peer', { with: names[p.guest_id]?.display_name || '' }, 'peer:' + p.id + ':h');
    await recordActivity(p.guest_id, 'peer', { with: names[p.host_id]?.display_name || '' }, 'peer:' + p.id + ':g');
  }
  return { success: true, done: !!(after.feedback_for_guest && after.feedback_for_host) };
}
export async function peerFeedbackReceived(accountId) {
  await initCommunity();
  const rows = await sql().query(`SELECT p.id, p.done_at, p.host_id, p.host_prefs, p.guest_prefs, CASE WHEN p.host_id=$1 THEN p.feedback_for_host ELSE p.feedback_for_guest END AS fb,
      CASE WHEN p.host_id=$1 THEN p.guest_id ELSE p.host_id END AS partner
    FROM desk_peer p WHERE (p.host_id=$1 OR p.guest_id=$1) AND p.status IN ('matched','done') ORDER BY p.created_at DESC LIMIT 20`, [accountId]);
  const names = await namesFor(rows.map(r => r.partner));
  return rows.filter(r => r.fb).map(r => ({ id: r.id, partner: names[r.partner]?.display_name || 'Your partner', prefs: r.host_id === accountId ? r.host_prefs : r.guest_prefs, feedback: r.fb }));
}
export { POINTS };
