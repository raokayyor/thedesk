import {spawnSync} from 'node:child_process';
for(const args of [['test/run-all.mjs'],['tests/test-hub-bank.cjs'],['--test','tests/desk-read-path.test.mjs','tests/tier-journey.test.mjs','tests/locked-cv.test.mjs','tests/desk-consistency.test.mjs','tests/preparation-hubs.test.mjs','tests/desk-navigation.test.mjs','tests/free-desk.test.mjs','tests/home-deadlines.test.mjs','tests/kayyor-notes.test.mjs','tests/practitioner-insights-integration.test.mjs','tests/free-first-fix.test.mjs','tests/home-cv-example.test.mjs','tests/answer-builders.test.mjs','tests/free-practise-phone.test.mjs','tests/competency-answers.test.mjs','tests/member-desk-redesign.test.mjs','tests/score-pages.test.mjs','tests/cv-data-minimisation.test.mjs','tests/result-browser-build.test.mjs','tests/result-tone.test.mjs','tests/your-lines.test.mjs','tests/public-reference-module.test.mjs','tests/kayyor-word.test.mjs','tests/next-steps-ui.test.mjs','tests/result-section-preservation.test.mjs']]){
 const r=spawnSync(process.execPath,args,{encoding:'utf8'});process.stdout.write(r.stdout||'');process.stderr.write(r.stderr||'');
 if(args[0].includes('run-stress')&&/PROBLEMS:/.test(r.stdout))throw Error('Stress suite reported consistency failures');
 if(r.error||r.status!==0)process.exit(r.status||1);if(args[0]==='test/run-all.mjs'&&!r.stdout.includes('All 8 checks passed'))throw Error('All eight framework checks must pass');
 if(args[0]==='tests/test-hub-bank.cjs'&&JSON.parse(r.stdout.trim()).numericalAnswersRecalculated!==1346)throw Error('The concept bank must recalculate 1346 answers');
 if(args[0].includes('run-heldout')&&!/lines \d+\/\d+ \(100%\), competencies \d+\/\d+ \(100%\)/.test(r.stdout))throw Error('Held-out agreement must be 100%');
}


