import {improveApplicationAnswer} from './lib/improve-answer.mjs';
// The pinned engine has no aboutYou shape-off option. Keep this adapter to plain
// speech tidying and word counting, rather than adding a motivation/STAR shape.
export function applicationImprovement(answer,options){
 if(options.theme!=='aboutYou')return improveApplicationAnswer(answer,options);
 const improved=String(answer).replace(/\b(um+|uh+|er+|basically|literally|you know|kind of|sort of)\b[,]?\s*/gi,'').replace(/\bi\b/g,'I').replace(/[ \t]+/g,' ').trim();
 const words=(improved.replace(/\[[^\]]*\]/g,'').match(/\S+/g)||[]).length,wordLimit=options.wordLimit;
 return {improved,gaps:[],changes:improved===answer?[]:['Tidied the spoken bits'],cut:[],note:words+' words. Your introduction, in your own words. Check it before using it.',...(wordLimit?{limit:{words,wordLimit,over:Math.max(0,words-wordLimit),note:words>wordLimit?(words-wordLimit)+' words over the '+wordLimit+'-word limit.':words+' of '+wordLimit+' words.'}}:{})};
}
