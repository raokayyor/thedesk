// Public teaching projection. Never publish source profiles, file paths or unapproved examples.
export function publicReferenceModule(lines,sources,traits){
 const approved=lines.filter(r=>sources[r.src]?.consent===true).map(r=>({cat:r.cat,line:r.line,why:r.why,role:r.role,pattern:r.match.source}));
 const patterns=lines.map(r=>({cat:r.cat,pattern:r.match.source,flags:r.match.flags})),checks=Object.entries(traits).map(([key,rx])=>({key,pattern:rx.source,flags:rx.flags}));
 return `const approved=${JSON.stringify(approved)},patterns=${JSON.stringify(patterns)},checks=${JSON.stringify(checks)};
export function referenceFor(text){const scored=approved.map(r=>({r,n:(String(text).match(new RegExp(r.pattern,'gi'))||[]).length})).filter(x=>x.n).sort((a,b)=>b.n-a.n);return scored[0]?.r||null;}
export function resemblesStrong(text){const t=String(text),cats=[...new Set(patterns.filter(r=>new RegExp(r.pattern,r.flags).test(t)).map(r=>r.cat))],traits=checks.filter(r=>new RegExp(r.pattern,r.flags).test(t)).map(r=>r.key);return cats.length&&traits.length>=2?{cats,traits}:null;}
`;
}
