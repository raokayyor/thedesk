import test from 'node:test';
import assert from 'node:assert/strict';
import {followUpsFor,mergeFollowUps} from '../cv-follow-ups.mjs';
import {rewriteLine} from '../lib/cv-rewrite.mjs';
test('training answers get relevant scale and outcome probes',()=>{const qs=followUpsFor({text:'Helped new starters'},{did:'Trained new starters'});assert.deepEqual(qs.map(q=>q.key),['did','who','changed']);assert.match(qs[1].ask,/How many people did you train/);assert.match(qs[2].ask,/after your training/)});
test('specific answers do not get repeated probes',()=>{assert.deepEqual(followUpsFor({text:'Stock checks'},{did:'Checked stock for 3 departments weekly',who:'the store manager',changed:'Identified 4 missing items before opening'}),[])});
test('empty skipped line does not trigger questions',()=>assert.deepEqual(followUpsFor({text:'Helped the team'},{}),[]));
test('vague claimed improvement asks for support without demanding invented numbers',()=>{const q=followUpsFor({text:'Reporting'},{did:'Prepared weekly reports for 4 managers',changed:'Reduced the time spent reporting'});assert.equal(q.length,1);assert.equal(q[0].key,'changed');assert.match(q[0].because,/do not invent/)});
test('follow-up facts reach the actual rewrite and skipped fields preserve originals',()=>{const a=mergeFollowUps({did:'Trained new starters',who:'',changed:'not sure'},{who:'3 new starters',changed:'Reduced stock errors by 20%'});const r=rewriteLine('Helped new starters',a);assert.equal(r.valid,true);assert.match(r.after,/3 new starters/);assert.match(r.after,/20%/);assert.equal(mergeFollowUps(a,{changed:''}).changed,a.changed)});
