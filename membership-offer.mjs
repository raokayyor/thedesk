import {FIRM_PACK_REFERENCE} from './data/firm-pack-reference.mjs';
export const membershipFirmCount=Object.keys(FIRM_PACK_REFERENCE).length;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const membershipBenefits=[
 ['Your CV, rebuilt.','Every weak line fixed using your own facts, in the format financial firms read easily. Download it as Word or PDF.','Your CV, rebuilt (Word or PDF)'],
 ['Firm-specific application answers.',"Stop staring at blank 250-word boxes: drafts for each firm's actual questions, built from your real experience.","Answers for each firm's questions"],
 ['Interviews, practised.',"Competency, video and technical questions, marked like a real interviewer, with the follow-ups they'll ask next.",'Interviews, marked, with follow-ups'],
 ['Know your firm cold.','What financial firms ask, how they hire, and their latest results explained.','Firm guides: what they ask, how they hire'],
 ['Tests and assessment centres.','Numerical and situational tests, plus group exercises, case studies and inbox.','Tests and assessment centres'],
 ['Learning hub.','Finance concepts and commercial awareness explained simply, with videos, examples and practice questions.','Learning hub: commercial awareness'],
 ["Your question, answered by someone who's done it.","Ask our practitioner panel and get a written reply, usually within 48 hours. Plus live Q&A with Kayyor every Monday.",'Your question answered by a practitioner']
];
export function membershipOfferMarkup({href='/signup.html?plan=member',sheet=false,home=false}={}){
 if(home)return `<section class="membership-offer" aria-label="Member benefits"><h3>Member</h3><p class="offer-price"><span class="offer-desktop">£89 once · covers your whole application season</span><span class="offer-phone">£89 once · your whole application season</span></p><p class="offer-terms">No auto-renewal · or 3 payments with Klarna</p><ul class="home-short-benefits">${[0,1,2,6].map(i=>`<li><span aria-hidden="true">✓</span><strong>${esc(membershipBenefits[i][2])}</strong></li>`).join('')}</ul><p class="home-offer-plus">Plus tests, firm guides and the learning hub.</p><p class="offer-marking"><em>Marked by a framework written with practitioners. Nothing invented.</em></p><a class="offer-button" href="${esc(href)}">Unlock · £89</a></section>`;
 return `<section class="membership-offer" ${sheet?'data-membership-offer':''} aria-label="Member benefits"><h3>Member</h3><p class="offer-price"><span class="offer-desktop">£89 once · covers your whole application season</span><span class="offer-phone">£89 once · your whole application season</span></p><p class="offer-terms">No auto-renewal · or 3 payments with Klarna</p><ul class="offer-desktop offer-benefits">${membershipBenefits.map(([lead,detail])=>`<li><strong>${esc(lead)}</strong> ${esc(detail)}</li>`).join('')}</ul><div class="offer-phone offer-accordion">${membershipBenefits.map(([lead,detail,title])=>`<details><summary><span aria-hidden="true">✓</span><strong>${esc(title)}</strong></summary><p>${esc(lead)} ${esc(detail)}</p></details>`).join('')}</div><p class="offer-marking offer-desktop"><strong>How we mark:</strong> a framework written with practitioners who've done the job. Consistent scores, and nothing invented: every line comes from your own experience.</p><p class="offer-marking offer-phone"><em>Marked by a framework written with practitioners. Nothing invented.</em></p><p class="offer-yours">Every answer built from your CV, finished by you. Not a generic AI answer.</p><a class="offer-button" href="${esc(href)}">Unlock · £89</a></section>`;
}
export function prepareMembershipSheet(container,{href='/signup.html?plan=member'}={}){
 container.querySelector('[data-membership-offer]')?.remove();for(const child of container.children)if(!child.matches('form,[data-close-member]'))child.setAttribute('data-offer-original','');container.classList.add('has-membership-offer');container.closest('dialog')?.classList.add('membership-offer-dialog');container.insertAdjacentHTML('beforeend',membershipOfferMarkup({href,sheet:true}));
}
export function bindMembershipOffer(root=globalThis.document){
 if(!root||root.__membershipOfferBound)return;root.__membershipOfferBound=true;
 root.addEventListener('toggle',event=>{const opened=event.target;if(!opened.matches?.('.offer-accordion details')||!opened.open)return;for(const item of opened.parentElement.querySelectorAll('details'))if(item!==opened)item.open=false;},true);
}
