import {insightById} from '../data/practitioner-insights.mjs';
export const firstTwoSentences=text=>(String(text||'').match(/[^.!?]+[.!?](?:["”])?(?=\s|$)/g)||[]).slice(0,2).join('').trim();
export function deskKayyorNote({cvScored=false,fixesOpened=false,member=false}={}){if(member||cvScored&&fixesOpened)return null;if(!cvScored)return {id:'desk-start',kicker:'KAYYOR',text:"Start with the free assessment, and let's fix your applications."};const note=insightById('kr-outcomes');return note?{id:note.id,kicker:"KAYYOR'S NOTE",text:firstTwoSentences(note.note)}:null;}
export function numericalStartNote(){const note=insightById('kr-online-tests');if(!note)return null;return {id:note.id,kicker:"KAYYOR'S NOTE",text:firstTwoSentences(note.note).replace(/ and move on\.$/,'…')};}
