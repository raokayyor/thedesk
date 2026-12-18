import {deskReady, cvDial, practiceDial} from '../lib/desk-ready.mjs';
import {overallScore, runFramework} from '../lib/cv-fault-framework.mjs';
import {conceptQuestions, conceptsWithQuestions} from '../lib/concept-questions.mjs';
import {PRACTITIONER_INSIGHTS} from '../data/practitioner-insights.mjs';

const interviewStages = /^(?:video interview|interview|interviews|assessment cent(?:re|er)|superday)$/i;
const closedStages = /^(?:offer|unsuccessful|rejected|withdrawn|closed)$/i;
const percent = (got, max) => Number.isFinite(got) && Number.isFinite(max) && max > 0 ? Math.max(0, Math.min(100, 100 * got / max)) : null;
export function stageFor(apps = []) { return apps.some(a => interviewStages.test(String(a.stage || '').trim())) ? 'interview' : 'applying'; }
export function datedAttempts(rows = []) {
  const out = {numeracy: [], commercial: [], hirevue: [], general: [], technical: []};
  const add = (key, score, at) => { if (Number.isFinite(score) && at && Number.isFinite(new Date(at).getTime())) out[key].push({score, at}); };
  for (const row of rows) {
    const d = row.data || {}, at = row.createdAt || row.created_at;
    if (row.kind === 'test') {
      for (const [group, key] of [['numerical', 'numeracy'], ['commercial', 'commercial']]) {
        const s = d[group];
        add(key, s ? percent(s.correct, s.total) : percent(d[group + 'Correct'], 5), at);
      }
    } else if (['markets-quiz','firm-quiz'].includes(row.kind)) {
      add('commercial', Number.isFinite(d.correct) ? percent(d.correct,d.total) : percent(d.score,d.outOf||100),at);
    } else if (row.kind === 'desk-mark') {
      const key=d.dial==='interview'||d.dial==='commercial'?'general':d.dial;
      if (['hirevue','general','technical'].includes(key)) add(key, percent(d.score, d.outOf), at);
    } else if (row.kind === 'hub-completion') add('technical', percent(d.score, d.max || 5), at);
    else if (row.kind === 'concept-test') add('technical', percent(d.correct, d.total), at);
    else if (row.kind === 'interview') {
      const type = d.kind || d.input?.kind;
      // Legacy feedback.overall is already /100; never multiply it by ten.
      if (d.format==='hirevue'||d.input?.format==='hirevue'||type==='hirevue') add('hirevue',percent(d.feedback?.overall,100),at);
      else if (['competency','motivation','commercial','markets','whyFirm','general'].includes(type)) add('general', percent(d.feedback?.overall, 100), at);
      else if (type === 'technical') add('technical', percent(d.feedback?.overall, 100), at);
    }
  }
  return out;
}
export function deskApplications(apps = [], now = new Date()) {
  const day = new Date(now.toISOString().slice(0, 10) + 'T00:00:00Z');
  const active = apps.filter(a => !closedStages.test(String(a.stage || '').trim()));
  const project = a => ({id: a.id, firm: a.firm || '', programme: a.programme || '', stage: a.stage || '', date: a.interviewDate || a.interviewAt || '', deadline: a.deadline || '', days: /^\d{4}-\d{2}-\d{2}/.test(a.deadline || '') ? Math.ceil((new Date(a.deadline.slice(0, 10) + 'T00:00:00Z') - day) / 86400000) : null});
  return {
    deadlines: active.map(project).filter(a => a.days != null && Number.isFinite(a.days) && a.days >= 0).sort((a,b) => a.days - b.days).slice(0,3),
    interviews: active.filter(a => interviewStages.test(String(a.stage || '').trim())).map(project),
  };
}
export function buildMemberDesk({assessmentId = '', cvText = '', route, applications = [], attempts = [], now = new Date()} = {}) {
  const history = datedAttempts(attempts);
  const dials = {cv: cvText.trim() ? cvDial(overallScore(cvText, {route})) : null};
  for (const key of Object.keys(history)) dials[key] = practiceDial(history[key], now);
  const stage = stageFor(applications), framework = cvText.trim() ? runFramework(cvText, {route}) : null;
  const ids = conceptsWithQuestions(), all = ids.flatMap(id => conceptQuestions(id, {member:true}).items);
  const day = Math.floor(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()) / 86400000);
  const question = all.length ? all[day % all.length] : null;
  return {assessmentId, stage, dials, applying: deskReady({stage:'applying', dials}), interview: deskReady({stage:'interview', dials}),
    ...deskApplications(applications, now), lines: framework?.focus?.length || 0, insights: PRACTITIONER_INSIGHTS.length,
    question: question ? {id:question.id, text:question.q, href:'/interview.html?concept=' + encodeURIComponent(question.id)} : null};
}
