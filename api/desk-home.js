import {deskHomeSummary} from '../server/desk-home-summary.mjs';
import {buildMemberDesk} from '../server/member-desk.mjs';
import {freeStepAccess} from '../server/next-step-access.mjs';
import {toneForCv} from '../server/result-tone.mjs';
import {currentTestMarks} from '../server/current-cv-tests.mjs';
import {lineReviewNudge} from '../server/deep-review-nudge.mjs';
import {latestCv as currentSavedCv} from '../lib/saved-cv.mjs';
import {runFramework as currentLineFramework,overallScore as currentLineScore} from '../lib/cv-fault-framework.mjs';
import {lineReviewFor,initLineReviews} from '../server/deep-line-store.mjs';
import {PEOPLE as PUBLIC_PEOPLE,PRACTITIONER_KEYS} from '../data/practitioner-people.mjs';
import {ownerItemScope} from '../server/owner-test-profiles.mjs';
import {cleanUniName} from '../lib/cv-fault-framework.mjs';
import {savedCheckHome} from '../lib/saved-check-home.mjs';
import {savedCheckLanding,latestOwnedCheck} from '../lib/check-destination.mjs';
import {WEIGHTS,currentAssessmentScore} from '../server/live-assessment-scoring.mjs';
import {nextExploreDeadlines} from '../lib/explore-deadline.mjs';
import {loadTargets,withTargets} from '../lib/assessment-target-store.mjs';
import {exploreDesk} from '../lib/explore-desk.mjs';
import {currentAccount} from '../lib/accounts.mjs';
import {firmLimit} from '../lib/tier-journey.mjs';
import {prepProgress} from '../lib/prep-progress.mjs';
import {deepFor,initDeep} from '../lib/deep-assessment.mjs';
import {sharedEvent} from '../lib/community-store.mjs';
// My Desk: one endpoint behind the student's home page.
// GET                         -> everything the home page shows (membership, readiness, actions, tools, applications)
// GET  ?view=test             -> a fresh 10-question test (5 commercial/technical + 5 numerical), answers withheld
// POST {action:'test', attemptId, answers:{commercial:[5], numerical:[5]}}  -> graded test, updates readiness
// POST {action:'app-save', id?, firm, programme, stage, deadline, url, notes}
// POST {action:'app-delete', id}
// GET  ?view=shortlist / POST {action:'tracker-sync', list}  -> the tracker's shortlist ({"Firm|Programme": {stage}}), kept on the account
//
// Readiness only moves on evidence: a new assessment or recheck, or a new test result (which replaces the
// numerical and commercial/technical parts of the score with your best of the last 3 tests, same weights as the assessment).
// Interview practice is shown separately and never changes readiness.
import { createRequire } from 'node:module';
import { randomInt } from 'node:crypto';
import { sql, sameOrigin, apiFailure, initStore, hash, owner } from '../lib/report-store.mjs';
import * as A from '../lib/value-accounts.mjs';
import { select as selectKnowledge, initKnowledge, KINDS } from '../lib/knowledge.mjs';
import { initQuestions } from '../lib/practitioner-questions.mjs';
import { entitlement } from '../lib/accounts.mjs';
import { FREE_PER_WEEK, PAID_PER_DAY } from '../lib/interview-feedback.mjs';
import { loadProgrammes, SECTOR_LABELS, TYPES } from '../server/live-programmes.mjs';

const require = createRequire(import.meta.url);
let BANK;
const bank = () => BANK ??= { technical: require('../data/technical.json'), numerical: require('../data/numerical.json') };
const ROUTE_CODE = { 'General Finance': 'commercial_general', 'Investment Banking / IBD': 'investment_banking', 'Accounting / Audit': 'accounting_audit', 'Sales & Trading / Markets': 'markets', 'Asset Management / Investing': 'asset_management' };
// Same stages as the programme tracker (tracker.html), so the two lists are one list.
export const STAGES = ['Shortlisted', 'Preparing', 'Applied', 'Online tests', 'Video interview', 'Interview', 'Assessment centre', 'Superday', 'Offer', 'Unsuccessful'];
const OPEN_STAGES = ['Shortlisted', 'Preparing'];
const FIRM_NEWS = [[/deutsche/i, 'db'], [/bank of america|bofa/i, 'bofa'], [/goldman/i, 'gs'], [/j\.?\s?p\.?\s?morgan|jpm/i, 'jpm'], [/barclays/i, 'barclays'], [/\bubs\b/i, 'ubs'], [/\bey\b|ernst/i, 'ey'], [/pwc|pricewaterhouse/i, 'pwc']];
export const newsKeyFor = firm => (FIRM_NEWS.find(([re]) => re.test(String(firm || ''))) || [])[1] || null;
export const band = s => s >= 75 ? 'Competitive' : s >= 65 ? 'Borderline' : 'Developing';
const TEST_FREE_DAYS = 30, TEST_PAID_PER_DAY = 10;
const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);

// Readiness timeline from assessments and tests, oldest first.
// Section scores as rates (0-1). Older tests stored commercialCorrect/numericalCorrect out of 5.
export function testRates(d) {
  const r = {};
  if (d.numerical) r.numerical = d.numerical.correct / d.numerical.total; else if (Number.isFinite(d.numericalCorrect)) r.numerical = d.numericalCorrect / 5;
  if (d.commercial) r.commercial = d.commercial.correct / d.commercial.total; else if (Number.isFinite(d.commercialCorrect)) r.commercial = d.commercialCorrect / 5;
  return r;
}
const testNote = d => ['commercial', 'numerical'].map(g => { const x = d[g] || (Number.isFinite(d[g + 'Correct']) ? { correct: d[g + 'Correct'], total: 5 } : null); return x ? `${g === 'commercial' ? 'commercial' : 'numerical'} ${x.correct}/${x.total}` : ''; }).filter(Boolean).join(', ');
export function readinessTimeline(assessments, tests) {
  const ev = [...assessments.map(a => ({ type: 'assessment', at: new Date(a.createdAt), a })), ...tests.map(t => ({ type: 'test', at: new Date(t.createdAt), t }))].sort((x, y) => x.at - y.at);
  const out = []; let base = null, recent = { numerical: [], commercial: [] };
  for (const e of ev) {
    if (e.type === 'assessment') {
      if (e.a.overall==null || !Number.isFinite(+e.a.overall)) continue;
      base = e.a;
      // The assessment's own questions count as its first test in each section.
      recent = { numerical: [], commercial: [] };
      if (e.a.breakdown) { recent.numerical.push((+e.a.breakdown.numerical || 0) / WEIGHTS.numerical); recent.commercial.push((+e.a.breakdown.technical || 0) / WEIGHTS.technical); }
      out.push({ at: e.at.toISOString(), kind: e.a.rootId ? 'Recheck' : 'Assessment', score: +e.a.overall, note: e.a.rootId ? 'Recheck of your updated CV' : 'Assessment' });
    } else if (base?.breakdown) {
      // Each section counts your best of the last 3 results: rewards improvement, limits one lucky or unlucky test.
      const r = testRates(e.t.data);
      for (const g of ['numerical', 'commercial']) if (Number.isFinite(r[g])) { recent[g].push(r[g]); if (recent[g].length > 3) recent[g].shift(); }
      const best = g => Math.max(...recent[g]);
      const b = base.breakdown;
      const score = Object.values(b).reduce((s, x) => s + (+x || 0), 0) - (+b.numerical || 0) - (+b.technical || 0) + Math.round(best('numerical') * WEIGHTS.numerical) + Math.round(best('commercial') * WEIGHTS.technical);
      out.push({ at: e.at.toISOString(), kind: 'Test', score, note: 'Test: ' + testNote(e.t.data) });
    }
  }
  return out;
}

// section: 'numerical' or 'commercial' (10 questions), or 'both' (5 + 5).
function pickTest(route, seen, section = 'both') {
  const code = ROUTE_CODE[route] || 'commercial_general';
  const draw = (list, n) => { const a = [...list], out = []; while (out.length < n && a.length) out.push(a.splice(randomInt(a.length), 1)[0]); return out; };
  const pool = (list, n) => { const fresh = list.filter(q => !seen.has(q.id)); return fresh.length >= n ? fresh : list; };
  // Mix of difficulties: mostly level 2, some 1 and 3.
  const mix = (list, n) => { const by = d => list.filter(q => q.difficulty === d); const k = Math.max(1, Math.round(n / 5)); const picked = [...draw(by(1), k), ...draw(by(2), n - 2 * k), ...draw(by(3), k)]; return picked.length === n ? picked : draw(list, n); };
  const n = section === 'both' ? 5 : 10;
  const t = pool(bank().technical.filter(q => q.route === code || q.route === 'commercial_general'), n);
  const u = pool(bank().numerical, n);
  return { commercial: section === 'numerical' ? [] : mix(t, n), numerical: section === 'commercial' ? [] : mix(u, n) };
}
const publicQ = q => ({ id: q.id, topic: q.topic, question: q.question, options: q.options, timeSec: q.timeSec });
const findQ = (group, id) => bank()[group === 'commercial' ? 'technical' : 'numerical'].find(q => q.id === id);

// The practitioner panel, as presented across the site (fullcycle.html).
const PANEL_ROUTES={rao:['Investment Banking / IBD','Sales & Trading / Markets','General Finance'],peter:['Asset Management / Investing'],neil:['Sales & Trading / Markets'],chris:['Accounting / Audit'],darren:['Sales & Trading / Markets','Asset Management / Investing'],vikram:['Accounting / Audit'],michael:['Investment Banking / IBD','Sales & Trading / Markets'],tareq:['Investment Banking / IBD','Sales & Trading / Markets']};
export const PANEL=PRACTITIONER_KEYS.map(key=>{const p=PUBLIC_PEOPLE[key];return {init:p.name.split(/\s+/).map(s=>s[0]).join(''),name:p.name,role:p.role,firms:(p.firms||[]).join(' · '),photo:p.photo||null,about:p.about,routes:PANEL_ROUTES[key]||[]};});
const panelMember = name => PANEL.find(m => m.name === name || m.name.split(' ').includes(name)) || null;
// Approved practitioner points for this student's firm and route, with who approved them.
async function practitionerLayer(req, res, profile, paid) {
  const out = { panel: PANEL.map(({ routes, ...m }) => m), lead: PANEL.find(m => m.routes.includes(profile.targetSector)) || PANEL[0], notes: {}, myth: null, approved: 0, question: null };
  try {
    await initKnowledge();
    const rows = await sql().query(`SELECT kind, statement, detail, firm, division, stage, stance, stance_note AS "stanceNote", practitioner FROM desk_knowledge WHERE status='approved' ORDER BY reviewed_at DESC LIMIT 1500`);
    out.approved = rows.length;
    const pick = (kinds) => {
      const chosen = selectKnowledge(rows, { firm: profile.targetFirm, division: profile.targetDivision || profile.targetSector, use: 'report', limit: 200 }).filter(i => i.stance !== 'disagree' && kinds.includes(i.kind));
      const i = chosen[0]; if (!i) return null;
      const m = panelMember(i.practitioner);
      return { kind: KINDS[i.kind], text: clean(i.statement + (i.stance === 'nuance' && i.stanceNote ? ' ' + i.stanceNote : ''), 260), firm: i.firm, by: m ? m.name : '', init: m ? m.init : '' };
    };
    out.notes = { interview: pick(['interviewer_looks_for', 'answer_technique', 'red_flag']), test: pick(['test_tip']), application: pick(['firm_insight', 'cv_tip', 'firm_question']), report: pick(['cv_tip', 'red_flag']) };
    const myth = selectKnowledge(rows, { firm: profile.targetFirm, division: profile.targetDivision || profile.targetSector, use: 'report', limit: 200 }).find(i => i.stance === 'disagree' && i.stanceNote);
    if (myth) { const m = panelMember(myth.practitioner); out.myth = { myth: clean(myth.statement, 220), view: clean(myth.stanceNote, 300), by: m ? m.name : '', init: m ? m.init : '' }; }
  } catch (e) { console.warn('practitioner layer: knowledge unavailable', e.message); }
  try {
    await initQuestions();
    const h = owner(req, res);
    const q = h ? (await sql().query(`SELECT id, practitioner, due_at AS "dueAt", answered_at AS "answeredAt" FROM desk_practitioner_questions WHERE owner_hash=$1 ORDER BY created_at DESC LIMIT 1`, [h]))[0] : null;
    out.question = q ? { id: q.id, answered: !!q.answeredAt, by: q.practitioner || '', dueAt: q.dueAt } : null;
  } catch (e) { console.warn('practitioner layer: questions unavailable', e.message); }
  out.canAsk = paid && !out.question;
  return out;
}
function cleanShortlist(list) {
  const out = {};
  if (!list || typeof list !== 'object' || Array.isArray(list)) return out;
  for (const [k, v] of Object.entries(list).slice(0, 200)) if (typeof k === 'string' && k.length <= 200 && k.includes('|')) out[k] = { stage: STAGES.includes(v?.stage) ? v.stage : 'Shortlisted' };
  return out;
}
async function getShortlist(p) {
  const r = (await sql().query(`SELECT id::text, data FROM desk_value_items WHERE principal=$1 AND kind='shortlist' AND coalesce(data->>'_ownerTestAssessmentId','')=$2 ORDER BY created_at DESC LIMIT 1`, [p,await ownerItemScope(p)]))[0];
  return r ? { id: r.id, list: cleanShortlist(r.data.list) } : { id: null, list: {} };
}
async function items(p, kinds, limit = 200) {
  return sql().query(`SELECT id::text, kind, data, created_at AS "createdAt" FROM desk_value_items WHERE principal=$1 AND kind = ANY($2) AND coalesce(data->>'_ownerTestAssessmentId','')=$3 ORDER BY created_at DESC LIMIT ${limit}`, [p, kinds,await ownerItemScope(p)]);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Vary','Cookie');
  try {
    if(req.method==='GET'&&(!req.query?.view||req.query.view==='summary'))return await deskHomeSummary(req,res);
    if(req.method==='GET'&&req.query?.explore==='1')return res.json(await exploreDesk());
    if(req.method==='GET'&&!req.query?.view&&!await currentAccount(req)){
     const browser=owner(req,res);if(!browser)return res.json(await exploreDesk());
     await initStore();const own=(await sql().query('SELECT 1 FROM desk_assessments d WHERE d.owner_hash=$1 AND NOT EXISTS(SELECT 1 FROM desk_account_assessments a WHERE a.assessment_id=d.id) LIMIT 1',[browser]))[0];
     if(!own)return res.json(await exploreDesk());
    }
    await initStore();
    const p = await A.principal(req, res);
    const paid = await A.isPaidOwner(p);
    if(!paid&&req.query?.view!=='programmes'){const landing=await savedCheckLanding(req,res);if(req.method==='GET'&&!req.query?.view){const row=await latestOwnedCheck(req,res);return res.json(row?savedCheckHome(await exploreDesk(),row,landing):await exploreDesk());}return res.status(402).json({error:'Your full review and personal tools are included in £89 for the year.',upgrade:true,next:landing?.redirect||'/assessment-start.html'});}
    await A.quotaLeft('desk-home-init', 1); // creates the saved-items tables on first use

    // Programmes students can add from the tracker: everything not yet closed, grouped by sector.
    if (req.method === 'GET' && req.query?.view === 'programmes') {
      const today = new Date().toISOString().slice(0, 10);
      const list = (await loadProgrammes()).programmes.filter(x => x.status !== 'closed' && !(x.closes && x.closes < today))
        .map(x => ({ key: x.firm + '|' + x.name, firm: x.firm, name: x.name, sector: x.sector, type: x.type, closes: x.closes, status: x.status }));
      const sectors = Object.entries(SECTOR_LABELS).map(([key, label]) => ({ key, label, count: list.filter(x => x.sector === key).length })).filter(x => x.count);
      return res.json({ sectors, types: TYPES.filter(t => list.some(x => x.type === t)), programmes: list });
    }
    if (req.method === 'GET' && req.query?.view === 'shortlist') return res.json({ list: (await getShortlist(p)).list,signedIn:p.startsWith('account:') });

    if(req.method==='GET'&&req.query?.view==='progress'){
      const summary=await A.ownerSummary(p),id=String(req.query.id||'');if(!summary.assessments.some(a=>a.id===id))return res.status(404).json({error:'Assessment not found.'});
      const row=(await sql().query("SELECT data FROM desk_value_items WHERE principal=$1 AND kind='prep-progress' AND data->>'id'=$2 ORDER BY created_at DESC LIMIT 1",[p,id]))[0];return res.json(row?.data||{id,done:{}});
    }

    if (req.method === 'GET' && req.query?.view === 'test') {
      const s = await A.ownerSummary(p);
      const route = s.assessments[0]?.route || 'General Finance';
      const recent = await items(p, ['test'], 20);
      if (!paid) return res.status(402).json({ error: 'Fresh tests are part of membership: unlimited 10-question tests from a bank of over 2,000, and your best of the last 3 counts towards your readiness.', member: false });
      if (false)
        return res.status(429).json({ error: 'Saved checks get one fresh test a month. Members get unlimited tests.', nextAt: new Date(new Date(recent[0].createdAt).getTime() + TEST_FREE_DAYS * 86400000).toISOString(), member: false });
      if (paid && !await A.useQuota('test:' + p, TEST_PAID_PER_DAY)) return res.status(429).json({ error: 'That’s ten tests today. Come back tomorrow.' });
      const section = ['numerical', 'commercial'].includes(req.query.section) ? req.query.section : 'both';
      const seen = new Set(recent.flatMap(r => [...(r.data.ids?.commercial || []), ...(r.data.ids?.numerical || [])]));
      const set = pickTest(route, seen, section);
      const ids = { commercial: set.commercial.map(q => q.id), numerical: set.numerical.map(q => q.id) };
      const attemptId = await A.saveItem(p, 'test-pending', { ids, route, section });
      return res.json({ attemptId, route, section, commercial: set.commercial.map(publicQ), numerical: set.numerical.map(publicQ) });
    }

    if (req.method === 'GET') {
      const s = await A.ownerSummary(p);
      const account = await A.currentAccount(req);
      const ids = s.assessments.map(a => a.id);
      const full = ids.length ? await sql().query(`SELECT id, result->'breakdown' AS breakdown, result->'weights' AS weights, result->'overallScore' AS "overallScore", result->'applicationCriteria' AS "applicationCriteria", result->'competencies' AS competencies, result->'atsReadiness' AS "atsReadiness", result->>'scoringVersion' AS "scoringVersion", result->'readinessComplete' AS "readinessComplete", input->'quiz' AS quiz, result->'priorities' AS priorities, result->>'band' AS band, input->'profile' AS profile, report->'plan' AS plan FROM desk_assessments WHERE id = ANY($1)`, [ids]) : [];
      const byId = Object.fromEntries(full.map(r => {const scored=currentAssessmentScore(r,r.quiz);return [r.id,{...r,breakdown:scored.breakdown,overall:scored.overallScore,band:scored.band}]}));
      const assessments = s.assessments.filter(a => !a.refundedAt).map(a => ({ ...a, overall:byId[a.id]?.overall??null, breakdown: byId[a.id]?.breakdown, priorities: byId[a.id]?.priorities, profile: byId[a.id]?.profile }));
      const [tests, apps, practice, savedAnswers, storyCounts] = await Promise.all([items(p, ['test'], 50), items(p, ['application'], 100), items(p, ['interview'], 30),paid?items(p,['answer'],150):[],paid?sql().query('SELECT count(*)::int AS count,coalesce(sum(used_in),0)::int AS uses FROM story_facts WHERE owner=$1',[p]).catch(e=>{if(e.code==='42P01')return [{count:0,uses:0}];throw e;}):[]]);
      const timeline = readinessTimeline(assessments, tests);
      const latest = assessments[0] || null;
      const paidRow = assessments.find(a => a.paidAt);
      let until = null;
      if (p.startsWith('account:')) { const e = await entitlement(p.slice(8)); until = e.active ? e.until : null; }
      else if (paidRow) until = new Date(new Date(paidRow.paidAt).getTime() + 365 * 86400000).toISOString();
      const now = timeline[timeline.length - 1] || null, first = timeline[0] || null;
      if(now&&first&&now.score>first.score)await sharedEvent(p,'readiness',{from:first.score,to:now.score},'readiness:'+p+':'+now.score);
      const scores = practice.map(x => x.data?.feedback?.overall).filter(Number.isFinite);
      const left = paid ? await A.quotaLeft('fb:' + p, PAID_PER_DAY).catch(() => null) : Math.max(0, FREE_PER_WEEK - await A.countItems(p, 'interview', 7));
      const short = await getShortlist(p);
      const progs = (await loadProgrammes().catch(() => ({ programmes: [] }))).programmes;
      const signupSaved=account?(await sql().query('SELECT data FROM desk_account_profiles WHERE account_id=$1',[account.id]))[0]?.data:null;
      if(paid&&account&&signupSaved?.ameliaMember){
        const fixture={firm:'J.P. Morgan',programme:'Summer internship',stage:'Shortlisted',deadline:'2026-11-20',pilotFixture:true};
        await sql().query("WITH claimed AS (UPDATE desk_account_profiles SET data=data || '{\"pilotTrackingSeeded\":true}'::jsonb WHERE account_id=$1 AND coalesce(data->>'pilotTrackingSeeded','false')<>'true' RETURNING account_id) INSERT INTO desk_value_items(principal,kind,data) SELECT $2,'application',$3::jsonb FROM claimed WHERE NOT EXISTS (SELECT 1 FROM desk_value_items WHERE principal=$2 AND kind='application' AND data->>'firm'='J.P. Morgan')",[account.id,p,JSON.stringify(fixture)]);
        apps.splice(0,apps.length,...await items(p,['application'],100));
      }
      const byKey = Object.fromEntries(progs.map(x => [x.firm + '|' + x.name, x]));
      const fromTracker = Object.entries(short.list).map(([k, v]) => { const x = byKey[k]; const [firm, ...rest] = k.split('|'); return { id: 't:' + k, source: 'tracker', firm: x?.firm || firm, programme: x?.name || rest.join('|'), stage: v.stage, deadline: x?.closes || '', rolling: !!x?.rolling, url: x?.url || '' }; });
      const applications = [...fromTracker, ...apps.map(a => {const live=byKey[a.data.firm+'|'+a.data.programme];return {id:a.id,source:'manual',...a.data,...(live?{deadline:live.closes||'',rolling:!!live.rolling,url:live.url||a.data.url}:{}),createdAt:a.createdAt};})].sort((x, y) => String(x.deadline || '9999').localeCompare(String(y.deadline || '9999')));

      const profile = account?.ownerTestProfile?latest?.profile||{}:withTargets({... (signupSaved||{}),...(latest?.profile||{})},await loadTargets(req,res));
      const firms = [...new Set([profile.targetFirm, ...(profile.targetFirms||[]), ...applications.map(a => a.firm)].filter(Boolean))];
      const news = [...new Set(firms.map(newsKeyFor).filter(Boolean))].slice(0, 3).map(key => ({ key, firm: firms.find(f => newsKeyFor(f) === key) }));
      let reference=paidRow||latest;
      if(paid&&ids.length){await initDeep();const completed=await sql().query("SELECT a.id,a.input FROM desk_assessments a JOIN desk_deep_assessments d ON d.assessment_id=a.id WHERE a.id=ANY($1) AND d.data->>'status'='complete' ORDER BY a.created_at DESC",[ids]);for(const row of completed){const valid=await deepFor(row);if(valid?.status==='complete'){reference=assessments.find(a=>a.id===row.id)||reference;break;}}}
      if(paid&&ids.length){await initLineReviews();const [review]=await sql().query("SELECT assessment_id FROM desk_deep_line_sessions WHERE assessment_id=ANY($1) AND data->>'status'='complete' ORDER BY updated_at DESC LIMIT 1",[ids]);if(review)reference=assessments.find(a=>a.id===review.assessment_id)||reference;}
      const deepRow=paid&&reference?(await sql().query('SELECT id,input,result,owner_hash,created_at FROM desk_assessments WHERE id=$1',[reference.id]))[0]:null;
      let deep=deepRow?await deepFor(deepRow):null;const lineReview=deepRow?await lineReviewFor(deepRow.id):null;let lineCv=lineReview?.data?.workingCv;if(lineReview?.data?.status==='complete'){const savedCv=await currentSavedCv(deepRow.owner_hash,deepRow.id);if(savedCv.source==='saved')lineCv=savedCv.text;deep={status:'complete',evaluation:{score:currentLineScore(lineCv,{route:lineReview.data.route,tests:lineReview.data.tests}).score,scope:'Your CV, saved line improvements and current test results'},testChoice:'carry'};}
      const activeLineReview=latest&&latest.id!==deepRow?.id?await lineReviewFor(latest.id):lineReview;const resumeNudge=paid?lineReviewNudge(activeLineReview):null;if(resumeNudge)resumeNudge.assessmentId=latest.id;
      const deepReady=deep?.status==='complete';const scoreRow=deepRow|| (latest?(await sql().query('SELECT id,input,owner_hash,created_at FROM desk_assessments WHERE id=$1',[latest.id]))[0]:null);const currentTests=currentTestMarks(scoreRow?.input?.quiz,tests.filter(t=>!scoreRow?.created_at||new Date(t.createdAt)>=new Date(scoreRow.created_at)));const savedScoreCv=scoreRow?await currentSavedCv(scoreRow.owner_hash,scoreRow.id):null;const scoreCv=savedScoreCv?.source==='saved'?savedScoreCv.text:scoreRow?.input?.scoredText||scoreRow?.input?.cvText;const cvTone=scoreCv?await freeStepAccess(toneForCv(scoreCv,{route:scoreRow.input.profile?.targetSector,tests:currentTests,firm:profile.targetFirm,assessmentId:scoreRow.id,member:paid}),scoreRow):null;if(deepReady&&cvTone)deep.evaluation.score=cvTone.score;
      const progressId=reference?.id;
      let savedProgress=progressId?(await sql().query("SELECT data FROM desk_value_items WHERE principal=$1 AND kind='prep-progress' AND data->>'id'=$2 ORDER BY created_at DESC LIMIT 1",[p,progressId]))[0]?.data:null;
      if(paid&&signupSaved?.ameliaMember&&progressId&&!signupSaved.ameliaTwoFixesSeeded){
        const initial=prepProgress(byId[progressId]?.plan||{},savedProgress||{});
        if(initial.total>=2){
          const claimed=await sql().query("UPDATE desk_account_profiles SET data=data || '{\"ameliaTwoFixesSeeded\":true}'::jsonb WHERE account_id=$1 AND coalesce(data->>'ameliaTwoFixesSeeded','false')<>'true' RETURNING account_id",[account.id]);
          if(claimed.length){const done={...initial.done};for(const task of initial.remaining.slice(0,Math.max(0,2-initial.completed)))done[task.id]=true;savedProgress={id:progressId,done,updatedAt:new Date().toISOString()};const prior=(await sql().query("SELECT id FROM desk_value_items WHERE principal=$1 AND kind='prep-progress' AND data->>'id'=$2 ORDER BY created_at DESC LIMIT 1",[p,progressId]))[0];if(prior)await sql().query('UPDATE desk_value_items SET data=$1::jsonb,created_at=now() WHERE id=$2 AND principal=$3',[JSON.stringify(savedProgress),prior.id,p]);else await A.saveItem(p,'prep-progress',savedProgress);}
        }
      }
      const prep=prepProgress(byId[progressId]?.plan||{},savedProgress||{});if(lineReview?.data?.status==='complete'){const f=currentLineFramework(lineCv,{route:lineReview.data.route});prep.next=f._all?.length?{title:f.reasons?.[0]?.text||f.teaserLine?.why||'Review your next CV line',minutes:5,href:'/cv.html?mode=deep'}:null;prep.completed=lineReview.data.items.filter(i=>i.state==='saved').length;prep.total=lineReview.data.items.length;}

      const reportUrl = paid && latest ? (deepReady?'/fullcycle.html?id=':'/deep-assessment.html?id=') + reference.id : latest ? '/result-final-design.html?id=' + latest.id : null;
      // The interview coach loads the student's CV and target from their (paid, else latest) assessment.
      const interviewUrl = paid ? '/interview.html?mode=member' : '/interview-taster.html'+(latest?'?id='+reference.id:'');

      // Next actions, most urgent first.
      const actions = [];
      const today = new Date(); today.setUTCHours(0, 0, 0, 0);
      for (const a of applications) {
        if (!a.deadline || !OPEN_STAGES.includes(a.stage)) continue;
        const days = Math.round((new Date(a.deadline + 'T00:00:00Z') - today) / 86400000);
        if (days >= 0 && days <= 14) actions.push({ tag: 'Deadline · Applications', title: `Submit ${a.firm}${a.programme ? ' ' + a.programme : ''} by ${new Date(a.deadline + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })}`, detail: days === 0 ? 'Due today' : days === 1 ? 'Due tomorrow' : `${days} days left`, href: '/tracker.html', urgent: days <= 3 });
      }
      if (!latest) actions.push({ tag: 'Start here', title: 'Take the free assessment', detail: 'Upload your CV and answer 10 questions. About 10 minutes.', href: '/assessment.html' });
      else if (paid&&deepReady) {for(const task of prep.remaining.slice(0,3)){
        const criteria=deep.evaluation.applicationCriteria||[],title=String(task.title)+' '+String(task.detail),name=/analys|valuation|finding|conclusion/i.test(title)?'analysis':/role|job|firm/i.test(title)?'roleRelevance':/result|output|outcome/i.test(title)?'outputs':/own|contribution|responsib/i.test(title)?'contribution':'clarity',criterion=criteria.find(c=>c.name===name);
        actions.push({tag:'Your next task',title:clean(task.title,120),detail:clean(task.detail,160)||'Complete this step in your preparation plan.',href:reportUrl+'#plan',pointsLabel:/test|numer|quiz|commercial/i.test(title)?'0 deep-score points · knowledge practice':criterion?name.replace('roleRelevance','Role relevance')+': '+criterion.points+'/5 evidence points · recheck to improve':'Evidence points assessed on recheck'});
      }}
      else if (latest.priorities?.[0]) actions.push({ tag: 'Your top priority', title: clean(latest.priorities[0].title, 90), detail: clean(latest.priorities[0].description, 160), href: reportUrl });
      const lastTest = tests[0];
      if (latest && (!lastTest || Date.now() - new Date(lastTest.createdAt).getTime() > 7 * 86400000)) actions.push({ tag: deepReady?'Test · track your knowledge':'Test · moves readiness', title: 'Take a fresh 10-question test', detail: 'New questions for your route. About 8 minutes.', href: '/tests.html' });
      const lastPractice = practice[0];
      const target = profile.targetFirm || applications[0]?.firm;
      if (!lastPractice || Date.now() - new Date(lastPractice.createdAt).getTime() > 3 * 86400000) actions.push({ tag: 'Practise · Interview', title: target ? `Practise an interview question for ${target}` : 'Practise an interview question', detail: 'On camera, timed like the real thing', href: interviewUrl });
      else { const weak = practice.filter(x => Number.isFinite(x.data?.feedback?.overall)).sort((a, b) => a.data.feedback.overall - b.data.feedback.overall)[0]; if (weak) actions.push({ tag: 'Practise · Interview', title: 'Retry your weakest answer', detail: `“${clean(weak.data.question, 90)}” scored ${weak.data.feedback.overall}`, href: interviewUrl }); }
      if (!applications.length) actions.push({ tag: 'Applications', title: 'Pick the programmes you’re applying for', detail: 'Live deadlines from the tracker, in one list with your prep', href: '/tracker.html' });

      for(const action of actions){
        if(/test/i.test(action.tag))action.pointsLabel='Tests: up to 12 points in this scoring part';
        else if(/deadline/i.test(action.tag))action.pointsLabel='0 score points · application deadline';
        else if(/interview/i.test(action.tag))action.pointsLabel='Practice feedback · separate score';
        else action.pointsLabel=action.pointsLabel||'Evidence points assessed on recheck';
      }
      const practitioners = await practitionerLayer(req, res, profile, paid);
      let challenge = null;
      try {
        const c = (await sql().query(`SELECT id, title, closes_at FROM desk_challenges WHERE opens_at <= now() AND scored_at IS NULL ORDER BY opens_at DESC LIMIT 1`))[0];
        const last = (await sql().query(`SELECT e.return_pct, (SELECT count(*) FROM desk_challenge_entries x WHERE x.challenge_id=e.challenge_id AND x.return_pct > e.return_pct)::int + 1 AS rank, (SELECT count(*)::int FROM desk_challenge_entries x WHERE x.challenge_id=e.challenge_id) AS n FROM desk_challenge_entries e JOIN desk_challenges c ON c.id=e.challenge_id WHERE e.principal=$1 AND c.scored_at IS NOT NULL ORDER BY c.closes_at DESC LIMIT 1`, [p]))[0];
        const entered = c ? !!(await sql().query('SELECT 1 FROM desk_challenge_entries WHERE challenge_id=$1 AND principal=$2', [c.id, p]))[0] : false;
        challenge = { current: c ? { title: c.title, closesAt: c.closes_at, open: new Date(c.closes_at) > new Date(), entered } : null, last: last ? { rank: last.rank, of: last.n, returnPct: +last.return_pct } : null };
      } catch (e) { challenge = null; }   // tables appear once the first challenge is posted
      let game = null;
      try {
        if (paid) {
        const g = (await sql().query(`SELECT id, name, day FROM desk_game WHERE status='live' ORDER BY created_at DESC LIMIT 1`))[0];
        if (g) {
          const px = Object.fromEntries((await sql().query('SELECT ticker, price FROM desk_game_prices WHERE game_id=$1', [g.id])).map(r => [r.ticker, +r.price]));
          const accts = await sql().query('SELECT principal, cash, positions FROM desk_game_accounts WHERE game_id=$1', [g.id]);
          const val = a => +a.cash + Object.entries(a.positions || {}).reduce((s, [t, q]) => s + q * (px[t] || 0), 0);
          const ranked = accts.map(a => ({ p: a.principal, v: val(a) })).sort((x, y) => y.v - x.v), i = ranked.findIndex(r => r.p === p);
          const head = (await sql().query('SELECT headline FROM desk_game_events WHERE game_id=$1 AND day=$2 ORDER BY id LIMIT 1', [g.id, g.day]))[0];
          game = { name: g.name, day: g.day, headline: head?.headline || '', me: i >= 0 ? { value: Math.round(ranked[i].v), rank: i + 1, players: ranked.length } : null };
        }
      } } catch (e) { game = null; }   // tables appear once the first game starts
      if (!paid && practitioners.myth) practitioners.myth = { locked: true, by: practitioners.myth.by, init: practitioners.myth.init };
      if (!paid) {
        // Saved checks: the assessment, a look at what members get, and the 30-second interview check.
        actions.length = 0;
        if (!latest) actions.push({ tag: 'Start here', title: 'Take the free assessment', detail: 'Your CV read against your target route: a readiness score and your top 3 fixes. About 10 minutes.', href: '/assessment.html' });
        else actions.push({ tag: 'Your result', title: latest.priorities?.[0] ? clean(latest.priorities[0].title, 90) : 'See your result', detail: latest.priorities?.[0] ? clean(latest.priorities[0].description, 160) : 'Your score and top 3 priorities', href: reportUrl });
        actions.push({ tag: 'Free · 30 seconds', title: target ? `Answer “Why ${target}?” in 30 seconds` : 'Try the 30-second interview check', detail: 'One question, marked on your opening. One free check a week.', href: '/interview.html?ready=1&taster=interview&trial=1' });
        actions.push({ tag: 'Membership', title: 'See what a member’s report looks like', detail: 'A full sample: CV rewrites, model answers, interview prep and a 30-day plan', href: '/fullcycle.html?sample=amelia' });
      }
      const usedNotes = new Set();
      for (const a of actions.slice(0, 3)) {
        const key = /Interview/.test(a.tag) ? 'interview' : /Test/.test(a.tag) ? 'test' : /Deadline|Applications/.test(a.tag) ? 'application' : 'report';
        const n = practitioners.notes[key];
        if (n && !usedNotes.has(n.text)) { a.note = paid ? n : { locked: true, by: n.by, init: n.init }; usedNotes.add(n.text); }   // one note per action, never twice; Saved checks see who has a note, not the note
      }
      return res.json({
        ownerControls:account?.email?.toLowerCase()==='kayyor.rao@thedeskfinance.co.uk',ownerTestProfile:account?.ownerTestProfile||null,sessionKey:account?hash('desk-ui:'+account.id+(account.ownerTestProfile?':'+account.ownerTestProfile.assessmentId:'')).slice(0,24):null,testFixture:signupSaved?.testFixture===true,signedIn: !!account, email: signupSaved?.pilotAccess?'':account?.email || '', emailReady: !!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM),
        memberDesk:paid?buildMemberDesk({assessmentId:scoreRow?.id,cvText:scoreCv||'',route:scoreRow?.input?.profile?.targetSector,applications,attempts:[...(scoreRow?.input?.quiz&&!scoreRow.input.quiz.skipped?[{kind:'test',data:scoreRow.input.quiz,createdAt:scoreRow.created_at}]:[]),...tests,...practice,...await items(p,['desk-mark','hub-completion','concept-test','markets-quiz','firm-quiz'],500)]}):undefined,
        cvTone,reviewNudge:resumeNudge,routeDeadlines:latest?nextExploreDeadlines(progs,new Date(),{route:profile.targetSector}):[],deep:paid&&latest?{status:deepReady?'complete':'draft',score:deepReady?deep.evaluation.score:null,scope:deepReady?deep.evaluation.scope:null,testChoice:deep?.testChoice}:null,member: paid, accountType:paid?'member':account?'free':'guest',needsAssessment:paid&&!latest,until, profile: { university: cleanUniName(clean(profile.university || signupSaved?.university, 120)), name: clean(profile.name||signupSaved?.name, 80), firstName: clean(account?.first_name,80), course:clean(profile.course||signupSaved?.course,120), year:clean(profile.year||signupSaved?.year,40), targetFirm: clean(profile.targetFirm, 80), targetFirms:profile.targetFirms||[], targetSector: clean(profile.targetRouteLabel||profile.targetSector, 80), targetDivision: clean(profile.targetRouteLabel||profile.targetDivision, 80), programme: clean(profile.programme, 80) },
        prep:paid?{...prep,remaining:undefined}:null,
        readiness: cvTone?{score:cvTone.score,band:band(cvTone.score),source:'cv',change:0,timeline:[]}:deepReady ? {score:deep.evaluation.score,band:band(deep.evaluation.score),source:'deep',change:0,timeline:[]} : now ? { score: now.score, band: band(now.score), source:'free',change: first ? now.score - first.score : 0, timeline: timeline.slice(-6).reverse() } : null,
        library:{answers:savedAnswers.length,storyFacts:Math.min(10,storyCounts[0]?.count||0),storyUses:storyCounts[0]?.uses||0},interviewUrl, report: latest ? { fixes:(latest.priorities||[]).slice(0,3).map((f,i)=>({title:clean(f.title,120),href:reportUrl+'#priority-'+(i+1)})),url: reportUrl, paid: paid, assessmentId: reference.id, breakdown: paid ? latest.breakdown || null : null, rechecks: s.assessments.filter(a => a.rootId).length } : null,
        tests: { last: lastTest ? { at: lastTest.createdAt, ...(() => { const r = testRates(lastTest.data); return { commercial: Number.isFinite(r.commercial) ? Math.round(r.commercial * 100) : null, numerical: Number.isFinite(r.numerical) ? Math.round(r.numerical * 100) : null }; })() } : null, count: tests.length, freeEveryDays: paid ? null : TEST_FREE_DAYS },
        interview: { recent: scores.slice(0, 6).reverse(), count: practice.length, left, per: paid ? 'today' : 'this week' },
        applications, stages: STAGES, news, actions: actions.slice(0, 8), practitioners, challenge, game,
        prices: { membership: '£89 for the year' }
      });
    }

    if (req.method !== 'POST') return res.status(405).end();
    if (!sameOrigin(req, res)) return;
    const b = req.body || {};
    if(b.action==='progress'){
      if(!paid)return res.status(402).json({error:'Membership required.'});const id=String(b.id||''),summary=await A.ownerSummary(p);if(!summary.assessments.some(a=>a.id===id))return res.status(404).json({error:'Assessment not found.'});
      const row=(await sql().query("SELECT report->'plan' AS plan FROM desk_assessments WHERE id=$1",[id]))[0],progress=prepProgress(row?.plan||{},{done:b.done}),data={id,done:progress.done,updatedAt:new Date().toISOString()};
      const prior=(await sql().query("SELECT id FROM desk_value_items WHERE principal=$1 AND kind='prep-progress' AND data->>'id'=$2 ORDER BY created_at DESC LIMIT 1",[p,id]))[0];
      if(prior)await sql().query('UPDATE desk_value_items SET data=$1::jsonb,created_at=now() WHERE id=$2 AND principal=$3',[JSON.stringify(data),prior.id,p]);else await A.saveItem(p,'prep-progress',data);
      return res.json({success:true,...progress,remaining:undefined});
    }
    if(b.action==='call-request'){
      if(!paid)return res.status(402).json({error:'Log in with membership to request a call.'});const practitioner=PANEL.find(x=>x.init===b.practitioner),email=String(b.email||'').trim().toLowerCase();
      if(!practitioner||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254)return res.status(400).json({error:'Choose a practitioner and add your email.'});
      if(!await A.useQuota('call-request:'+p,5))return res.status(429).json({error:'Your requests are saved. Please wait for a reply before sending more.'});
      const own=await A.ownerSummary(p),profile=own.assessments[0]?(await sql().query("SELECT input->'profile' AS profile FROM desk_assessments WHERE id=$1",[own.assessments[0].id]))[0]?.profile:{};const id=await A.saveItem(p,'enquiry',{type:'coaching',sessionType:'interview',durationMinutes:45,priceGBP:79,currency:'GBP',name:clean(profile?.name,80)||'Member',university:cleanUniName(clean(profile?.university,120)),email,practitioner:practitioner.name,note:'Interview 1/1 — £99 for 45 minutes, with written feedback afterwards. Requested with '+practitioner.name+'\nTopic: '+clean(b.topic,1500)+'\nAvailability: '+clean(b.availability,500),status:'requested'});return res.json({success:true,id});
    }


    if (b.action === 'test') {
      if (!/^\d{1,18}$/.test(String(b.attemptId || ''))) return res.status(400).json({ error: 'Start a new test.' });
      const pend = (await sql().query(`SELECT id::text, data, created_at FROM desk_value_items WHERE id=$1 AND principal=$2 AND kind='test-pending'`, [String(b.attemptId), p]))[0];
      if (!pend || Date.now() - new Date(pend.created_at).getTime() > 3 * 3600000) return res.status(400).json({ error: 'This test has expired. Start a new one.' });
      const out = { ids: pend.data.ids, route: pend.data.route, section: pend.data.section || 'both', review: [] };
      for (const g of ['commercial', 'numerical']) {
        const ids = pend.data.ids[g] || [], ans = b.answers?.[g] || [];
        if (!Array.isArray(ans) || ans.length !== ids.length || ans.some(x => !Number.isInteger(x) || x < 0 || x > 3)) return res.status(400).json({ error: 'Answer every question.' });
        if (!ids.length) continue;
        out[g] = { correct: 0, total: ids.length };
        ids.forEach((id, i) => {
          const q = findQ(g, id); if (!q) return;
          const right = ans[i] === q.answer; if (right) out[g].correct++;
          out.review.push({ section: g, topic: q.topic, question: q.question, options: q.options, chosen: ans[i], answer: q.answer, right, working: q.working?.length ? q.working : [], explanation: q.concept || q.explanation || '', trap: q.trap || '' });
        });
      }
      const { review, ...stored } = out;
      const testScore=['commercial','numerical'].reduce((s,k)=>s+(out[k]?.correct||0),0),testOf=['commercial','numerical'].reduce((s,k)=>s+(out[k]?.total||0),0);
      const previousTests=await items(p,['test'],100),pastRates=previousTests.filter(x=>x.data?.section===out.section).map(x=>{const parts=['commercial','numerical'].map(k=>x.data[k]).filter(Boolean);return parts.reduce((s,x)=>s+x.correct,0)/Math.max(1,parts.reduce((s,x)=>s+x.total,0));});
      await sharedEvent(p,'test',{section:out.section,score:testScore,of:testOf,bestYet:testOf>0&&testScore/testOf>Math.max(0,...pastRates)},'test:'+pend.id);
      await sql().query(`UPDATE desk_value_items SET kind='test', data=$3::jsonb, created_at=now() WHERE id=$1 AND principal=$2`, [pend.id, p, JSON.stringify(stored)]);
      const s = await A.ownerSummary(p);
      const assessments = s.assessments.filter(a => !a.refundedAt);
      const bd = assessments.length ? (await sql().query(`SELECT id, result->'breakdown' AS breakdown, result->'weights' AS weights, result->'overallScore' AS "overallScore", result->'applicationCriteria' AS "applicationCriteria", result->'competencies' AS competencies, result->'atsReadiness' AS "atsReadiness", result->>'scoringVersion' AS "scoringVersion", result->'readinessComplete' AS "readinessComplete", input->'quiz' AS quiz FROM desk_assessments WHERE id = ANY($1)`, [assessments.map(a => a.id)])) : [];
      const map = Object.fromEntries(bd.map(r => [r.id,currentAssessmentScore(r,r.quiz)]));
      const timeline = readinessTimeline(assessments.map(a => ({ ...a, overall:map[a.id]?.overallScore??null, breakdown:map[a.id]?.breakdown })), await items(p, ['test'], 50));
      const now = timeline[timeline.length - 1], before = timeline[timeline.length - 2];
      const latest=assessments[0],scoreRow=latest?(await sql().query('SELECT id,input,owner_hash,created_at FROM desk_assessments WHERE id=$1',[latest.id]))[0]:null,saved=scoreRow?await currentSavedCv(scoreRow.owner_hash,scoreRow.id):null,marks=currentTestMarks(scoreRow?.input?.quiz,(await items(p,['test'],100)).filter(t=>!scoreRow?.created_at||new Date(t.createdAt)>=new Date(scoreRow.created_at))),updated=scoreRow?toneForCv(saved?.source==='saved'?saved.text:scoreRow.input.scoredText||scoreRow.input.cvText,{route:scoreRow.input.profile?.targetSector,tests:marks}):null;
      return res.json({ success: true, section: out.section, commercial: out.commercial || null, numerical: out.numerical || null, review: out.review, readiness: updated?{score:updated.score,band:band(updated.score),previous:null}:now ? { score: now.score, band: band(now.score), previous: before?.score ?? null } : null });
    }

    if (b.action === 'tracker-sync') {
      const list = cleanShortlist(b.list), cur = await getShortlist(p);const manual=await items(p,['application'],100);if(!firmLimit(list,paid,manual.map(a=>a.data.firm)))return res.status(402).json({error:'Saved checks can track up to 3 firms. Membership opens the full tracker.',upgrade:true});
      if (cur.id) await sql().query(`UPDATE desk_value_items SET data=$3::jsonb, created_at=now() WHERE id=$1 AND principal=$2`, [cur.id, p, JSON.stringify({ list })]);
      else await A.saveItem(p, 'shortlist', { list });
      return res.json({ success: true, count: Object.keys(list).length });
    }
    if (b.action === 'tracker-add') {
      const valid = new Set((await loadProgrammes()).programmes.map(x => x.firm + '|' + x.name));
      const keys = (Array.isArray(b.keys) ? b.keys : []).filter(k => typeof k === 'string' && valid.has(k)).slice(0, 200);
      const cur = await getShortlist(p), list = { ...cur.list };
      let added = 0;
      for (const k of keys) if (!list[k] && Object.keys(list).length < 200) { list[k] = { stage: 'Shortlisted' }; added++; }
      if(!firmLimit(list,paid,(await items(p,['application'],100)).map(a=>a.data.firm)))return res.status(402).json({error:'Saved checks can track up to 3 firms.',upgrade:true});if (cur.id) await sql().query(`UPDATE desk_value_items SET data=$3::jsonb WHERE id=$1 AND principal=$2`, [cur.id, p, JSON.stringify({ list })]);
      else await A.saveItem(p, 'shortlist', { list });
      return res.json({ success: true, added, list });
    }
    if (b.action === 'app-stage' && String(b.id || '').startsWith('t:')) {
      const cur = await getShortlist(p), k = String(b.id).slice(2);
      if (!cur.list[k] || !STAGES.includes(b.stage)) return res.status(400).json({ error: 'Unknown application.' });
      cur.list[k] = { stage: b.stage };
      await sharedEvent(p,'stage',{firm:k.split('|')[0],stage:b.stage},'stage:'+p+':'+k+':'+b.stage);
      await sql().query(`UPDATE desk_value_items SET data=$3::jsonb WHERE id=$1 AND principal=$2`, [cur.id, p, JSON.stringify({ list: cur.list })]);
      return res.json({ success: true });
    }
    if (b.action === 'app-save') {
      const firm = clean(b.firm, 80);
      if (!firm) return res.status(400).json({ error: 'Enter the firm.' });const cur=await getShortlist(p),manual=await items(p,['application'],100);if(!firmLimit(cur.list,paid,[...manual.filter(a=>a.id!==String(b.id||'')).map(a=>a.data.firm),firm]))return res.status(402).json({error:'Saved checks can track up to 3 firms.',upgrade:true});
      const data = { firm, programme: clean(b.programme, 80), stage: STAGES.includes(b.stage) ? b.stage : 'Shortlisted', deadline: /^\d{4}-\d{2}-\d{2}$/.test(b.deadline || '') ? b.deadline : '', url: /^https:\/\/[^\s]{3,300}$/.test(b.url || '') ? b.url : '', notes: clean(b.notes, 500) };
      if (b.id) {
        if (!/^\d{1,18}$/.test(String(b.id))) return res.status(400).json({ error: 'Unknown application.' });
        const r = await sql().query(`UPDATE desk_value_items SET data=$3::jsonb WHERE id=$1 AND principal=$2 AND kind='application' RETURNING id::text`, [String(b.id), p, JSON.stringify(data)]);
        if (!r.length) return res.status(404).json({ error: 'Unknown application.' });
        await sharedEvent(p,'stage',{firm:data.firm,stage:data.stage},'stage:'+p+':'+r[0].id+':'+data.stage);
        return res.json({ success: true, id: r[0].id });
      }
      const n = (await sql().query(`SELECT count(*)::int AS n FROM desk_value_items WHERE principal=$1 AND kind='application'`, [p]))[0].n;
      if (n >= 100) return res.status(400).json({ error: 'That’s 100 applications. Remove some old ones first.' });
      return res.json({ success: true, id: await A.saveItem(p, 'application', data) });
    }
    if (b.action === 'app-delete' && String(b.id || '').startsWith('t:')) {
      const cur = await getShortlist(p); delete cur.list[String(b.id).slice(2)];
      if (cur.id) await sql().query(`UPDATE desk_value_items SET data=$3::jsonb WHERE id=$1 AND principal=$2`, [cur.id, p, JSON.stringify({ list: cur.list })]);
      return res.json({ success: true });
    }
    if (b.action === 'app-delete') return res.json({ success: (await sql().query(`DELETE FROM desk_value_items WHERE id=$1 AND principal=$2 AND kind='application' RETURNING id`, [String(b.id || '').replace(/\D/g, '') || '0', p])).length > 0 });
    return res.status(400).json({ error: 'Unknown action.' });
  } catch (e) { return apiFailure(res, e); }
}
