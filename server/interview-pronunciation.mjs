// Speech-only aliases. Written questions, transcripts and marking retain the original terms.
export function interviewSpeechText(text){return String(text)
 .replace(/\bWACC\b/gi,'double you, ay, see, see')
 .replace(/\bEV\s*\/\s*EBITDA\b/gi,'ee vee to ee bit dah')
 .replace(/\bEBITDA\b/gi,'ee bit dah')
 .replace(/\bP\s*\/\s*E(?:\s+(ratios?))?\b/gi,(_,label)=>'pee ee ratio'+(label?.toLowerCase()==='ratios'?'s':''))
 .replace(/\bEV\b/g,'ee vee')
 .replace(/\bDCF\b/g,'dee see eff')
 .replace(/\bIPO(s)?\b/g,(_,plural)=>'eye pee oh'+(plural?'s':''))
 .replace(/\bM\s*&\s*A\b/g,'em and ay');}
