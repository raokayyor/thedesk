import fs from 'node:fs/promises';
import path from 'node:path';
await import('./check-free-framework.mjs');
const root=process.cwd(),out=path.join(root,'.site');
await fs.mkdir(out,{recursive:true});
const serverOnlyEngines=new Set(['lib/gemini.mjs','lib/cv-crosscheck.mjs','lib/cv-reading.mjs','lib/answer-review.mjs','lib/firm-results.mjs','lib/concept-questions.mjs','lib/learning-hub.mjs','lib/master-skills.mjs','lib/cheat-sheet.mjs','lib/concept-practice.mjs','lib/cv-tailor.mjs','lib/cv-session.mjs','lib/member-interview.mjs','lib/deep-review.mjs','lib/cv-rewrite.mjs','lib/member-applications.mjs','lib/how-to-answer.mjs','lib/hirevue-set.mjs','lib/firm-interview.mjs','lib/technical-answers.mjs','lib/firm-insight.mjs']);for(const rel of serverOnlyEngines)await fs.rm(path.join(out,rel),{force:true});
const privateLessonVideos=new Set(['dcf','wacc','terminal-value','bonds-rates','ebitda','pe-ratio','three-statements','rate-rise','three-ways'].map(s=>'video/'+s+'.mp4'));const previewOutput=path.resolve(out,'video/previews');if(!previewOutput.startsWith(path.resolve(out)+path.sep))throw Error('Invalid preview output');await fs.rm(previewOutput,{recursive:true,force:true});for(const rel of privateLessonVideos)await fs.rm(path.join(out,rel),{force:true});
await fs.rm(path.join(out,'data/reviews'),{recursive:true,force:true});
const excluded=new Set(['.git','.site','.vercel','node_modules','outputs','docs','design','test','tests','scripts','api','server','knowledge','.github']);
for(const name of await fs.readdir(root)){
 if(excluded.has(name)||name.startsWith('.env')||name.endsWith('.md')||name.endsWith('.log')||name.startsWith('live-engine-'))continue;
 await fs.cp(path.join(root,name),path.join(out,name),{recursive:true,filter:source=>{
  const rel=path.relative(root,source).replaceAll('\\','/');
  return !rel.startsWith('data/reviews')&&!rel.startsWith('video/previews')&&!privateLessonVideos.has(rel)&&!/^video\/.*-voice-script\.txt$/.test(rel)&&!rel.endsWith('.md')&&!serverOnlyEngines.has(rel)&&rel!=='data/interview-accounting.json'&&rel!=='data/knowledge'&&!rel.startsWith('data/knowledge/');
 }});
}
console.log('Static site built; pending accounting and staff sources excluded.');

// Compile the result's complete browser dependency graph; missing exports fail the build.
await (await import('esbuild')).build({entryPoints:['result-free.js','why-firm-sheet.js','firm-mark.js'].map(p=>path.join(root,p)),outdir:out,bundle:true,platform:'browser',format:'esm',target:'es2022'});
