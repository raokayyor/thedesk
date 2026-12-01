// Editorial quality is assessed against evidence, never inferred from trigger words.
// The legacy gradeWhyFirm is a structure diagnostic, not this editorial review.
export const WHY_FIRM_QUALITY_VERSION = 'why-firm-editorial-v1';
export const WHY_FIRM_QUALITY_CRITERIA = [
  {id:'firmRole',max:20,question:'Why this firm, in this division?',anchors:[
    'No relevant firm reason, or the wrong division.',
    'Prestige, size, broad services or a website description.',
    'An accurate capability, but no explanation of why this seat matters.',
    'A sourced firm-and-role reason, with an explicit explanation of its appeal.',
    'A precise thesis connecting a supported platform, client problem or team to the candidate’s direction; defensible against alternatives.'
  ]},
  {id:'personalReasoning',max:20,question:'Why does that reason matter to this person?',anchors:[
    'Invented motivation or no personal connection.',
    'A generic ambition appended to a firm fact.',
    'Relevant experience is mentioned, but the connection is asserted.',
    'The answer explains how actual experience links to this choice; proposed motivation is clearly marked for confirmation.',
    'A convincing causal chain between actual experience, this firm and the next step. Any suggested preference is explicitly marked, not passed off as confirmed.'
  ]},
  {id:'proof',max:20,question:'What did the candidate actually do that supports the reasoning?',anchors:[
    'No candidate evidence, or invented responsibility.',
    'Job title, duty list or weak CV line pasted into the answer.',
    'A specific supported personal action, but its relevance remains thin.',
    'A precise personal action whose relevance to the role is explained; an outcome is used when available.',
    'The strongest relevant action and supported outcome or concrete detail prove the point economically. Numbers are useful evidence, not compulsory decoration.'
  ]},
  {id:'researchMeaning',max:15,question:'Has research been understood rather than name-dropped?',anchors:[
    'No usable research, or an inaccurate/unsupported example.',
    'A deal, employee name or firm slogan is merely listed.',
    'Relevant sourced research, but only a superficial explanation.',
    'A sourced platform example, transaction or genuine conversation is interpreted and linked to the intended work.',
    'The candidate explains a specific implication or trade-off and why it reinforces their choice; deal role/status/date are correct where used.'
  ]},
  {id:'contribution',max:10,question:'What would this candidate bring?',anchors:[
    'No contribution or an invented skill.',
    'Enthusiasm, hard work or eagerness to learn only.',
    'A supported skill, but the closing repeats the proof sentence.',
    'A credible contribution linked to actual junior work, grounded in evidence.',
    'A concrete, proportionate contribution closes the argument and adds meaning instead of restating the CV action.'
  ]},
  {id:'distinctiveness',max:5,question:'Does it survive the bank-name and candidate-name swap tests?',anchors:[
    'Both names can be swapped without changing the reasoning.',
    'Only proper nouns make it look tailored.',
    'One side is specific; the other remains interchangeable.',
    'Both firm and candidate choices materially affect the reasoning.',
    'The pairing is distinctive without claiming that a common capability is unique.'
  ]},
  {id:'writing',max:5,question:'Is it clear, natural and non-repetitive?',anchors:[
    'Broken grammar, contradictions or unreadable prose.',
    'Repeated ideas, inflated language or obvious stitched-together sentences.',
    'Readable but wordy, mechanical or abstract.',
    'Plain English, clean grammar and a logical progression; each sentence adds something.',
    'Precise, fluent and economical; no filler, repeated evidence or artificial sophistication.'
  ]},
  {id:'format',max:5,question:'Does it answer the actual written prompt?',anchors:[
    'Wrong question, wrong firm or exceeds the stated word limit.',
    'Mostly a spoken script or unrelated biography.',
    'Answers the prompt but uses space poorly.',
    'Written application prose within the supplied limit, with a direct opening and close.',
    'Depth is proportionate to the prompt and evidence; no padding or arbitrary four-sentence/90-word restriction.'
  ]}
];

export const WHY_FIRM_HARD_FAILURES = [
  'unsupportedCandidateClaim','unconfirmedMotivation','inventedConversation',
  'unsupportedFirmClaim','wrongFirmOrDivision','wrongDealRoleOrStatus',
  'contradiction','brokenGrammar','semanticRepetition'
];

export function whyFirmQualityInstructions(){
  return `EDITORIAL QUALITY RUBRIC (${WHY_FIRM_QUALITY_VERSION}, 100 points):
${WHY_FIRM_QUALITY_CRITERIA.map(c=>`${c.id} (${c.max}): ${c.question} Rating 0–4: ${c.anchors.map((a,i)=>`${i}=${a}`).join(' | ')}`).join('\n')}
Use People / Platform / Proof and the four-part template as reasoning, not a fixed sentence count. A sourced platform example can replace a deal; a real conversation is useful only if supplied and interpreted. Never invent networking, feelings, ambitions, results or a claim of having followed a deal. Proposed motivation must be marked for confirmation separately from CV facts.
Audit every factual and personal claim against supplied source IDs. For any deal check the adviser, client, side, status, date and source. Reject ${WHY_FIRM_HARD_FAILURES.join(', ')}. Test semantic repetition, not just repeated strings. Read aloud for grammar.
Review with an exact answer excerpt, source IDs and a reason for every dimension. Do not award marks merely for phrases such as 'appeals to me' or 'I would bring'. Draft, critique, revise, then assess again. A release candidate needs 85/100, every dimension at least 3/4, complete claim audit and no hard failure. This is The Desk’s internal editorial standard, not an employer’s scoring system or a promise of success. A structure score is never evidence that editorial quality passed. If the evidence cannot meet the standard, return targeted gaps and an honest draft, not an invented high-scoring answer.`;
}

// A reviewer supplies semantic judgments. This function validates their evidence
// and applies the rubric consistently; it does not pretend to understand prose
// quality or verify a source merely because a keyword appears.
export function assessWhyFirmReview({answer,wordLimit,review,sources=[]}={}){
  const errors=[];
  const text=String(answer||'').trim();
  const sourceMap=new Map(sources.map(s=>[s.id,s]));
  // PDF typography is not a factual difference. Keep words/numbers and contiguous
  // passage boundaries strict, while tolerating smart quotes, dashes and wrapping.
  const norm=s=>String(s||'').replace(/[‘’]/g,"'").replace(/[–—]/g,'-').replace(/\s+/g,' ').trim().toLowerCase();
  const includes=(haystack,needle)=>norm(haystack).includes(norm(needle));
  const failures=WHY_FIRM_HARD_FAILURES.filter(k=>review?.failures?.includes(k));
  if(!text)errors.push('Answer is empty');
  if(!Number.isInteger(wordLimit)||wordLimit<1)errors.push('Explicit word limit required');
  const words=text.split(/\s+/).filter(Boolean).length;
  if(words>wordLimit)errors.push('Word limit exceeded');
  const checks=WHY_FIRM_QUALITY_CRITERIA.map(c=>{
    const r=review?.dimensions?.[c.id];
    const valid=Number.isInteger(r?.rating)&&r.rating>=0&&r.rating<=4;
    if(!valid)errors.push(`${c.id}: rating 0–4 required`);
    if(!r?.reason?.trim())errors.push(`${c.id}: editorial rationale required`);
    if(valid&&r.rating>0&&(!r.quote?.trim()||!includes(text,r.quote)))errors.push(`${c.id}: exact answer excerpt required`);
    if(['firmRole','personalReasoning','proof','researchMeaning','contribution'].includes(c.id)&&r?.rating>0){
      if(!r.sourceIds?.length||r.sourceIds.some(id=>!sourceMap.has(id)))errors.push(`${c.id}: known evidence source IDs required`);
    }
    return {id:c.id,max:c.max,rating:valid?r.rating:0,points:valid?r.rating*c.max/4:0};
  });
  const claims=review?.claims;
  if(review?.claimAuditComplete!==true||!Array.isArray(claims)||!claims.length)errors.push('Complete claim audit required');
  for(const claim of claims||[]){
    const source=sourceMap.get(claim.sourceId);
    if(!claim.quote?.trim()||!includes(text,claim.quote))errors.push('Claim must quote the answer exactly');
    if(!source||!claim.sourceQuote?.trim()||!includes(source?.text,claim.sourceQuote))errors.push('Claim must cite an exact supplied source passage');
    if(claim.supported!==true)errors.push('Unsupported claim');
    if(claim.type==='motivation'&&source?.kind!=='candidate-confirmed')errors.push('Motivation requires candidate confirmation');
    if(claim.type==='proposed-motivation'){
      const marked=[...text.matchAll(/\[Confirm:\s*([^\]]+)\]/g)].map(m=>m[0]);
      if(source?.kind!=='proposed-motivation'||!marked.some(m=>m.includes(claim.quote)))errors.push('Suggested motivation must be visibly marked for confirmation');
    }
    if(claim.type==='firm'&&source?.kind!=='official-firm')errors.push('Firm claim requires an official source');
    if(claim.type==='deal'&&(source?.kind!=='official-firm'||!source.url||!source.checked||!claim.roleStatusChecked))errors.push('Deal requires dated official source and role/status audit');
  }
  if(!Array.isArray(review?.failures)||review.failures.some(k=>!WHY_FIRM_HARD_FAILURES.includes(k)))errors.push('Explicit recognised hard-failure audit required');
  const rawScore=Math.round(checks.reduce((n,c)=>n+c.points,0));
  const coreWeak=checks.some(c=>['firmRole','personalReasoning','proof'].includes(c.id)&&c.rating<3);
  const score=errors.length||failures.length?null:Math.min(rawScore,coreWeak?59:100);
  return {version:WHY_FIRM_QUALITY_VERSION,kind:'editorial-review',score,rawScore,words,checks,failures,errors,
    publishable:score!==null&&score>=85&&checks.every(c=>c.rating>=3),
    status:errors.length||failures.length?'rejected':score>=85&&checks.every(c=>c.rating>=3)?'ready-for-review':'revise'};
}
