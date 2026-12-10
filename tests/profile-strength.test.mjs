import test from 'node:test';
import assert from 'node:assert/strict';
import {assessProfileStrength,scoreUniversity,scoreGrade,scoreExperience} from '../lib/profile-strength.mjs';
test('LSE starts higher than Southampton, openly',()=>{const l=scoreUniversity({university:'London School of Economics'}),s=scoreUniversity({university:'University of Southampton'});assert.equal(l.group,'A');assert.equal(s.group,'C');assert.ok(l.points>s.points);assert.match(s.note,/networking/);});
test('grades map to the 2:1 screen',()=>{assert.equal(scoreGrade({grade:'Predicted 2:1'}).points,6);assert.equal(scoreGrade({grade:'First'}).points,8);assert.equal(scoreGrade({grade:'2:2'}).points,2);assert.equal(scoreGrade({grade:''}).points,3);});
test('a Goldman spring week and a BB internship are recognised',()=>{assert.equal(scoreExperience('Goldman Sachs — Spring Insight Week, 2025').points,8);assert.equal(scoreExperience('J.P. Morgan\nSummer Analyst, Investment Banking, 2025').points,12);assert.equal(scoreExperience('Deloitte — Audit Intern').points,8);assert.equal(scoreExperience('Barista, Costa Coffee').points,0);});
test('a strong profile with terse bullets still scores high on profile',()=>{const p=assessProfileStrength({university:'LSE',grade:'First'},'Goldman Sachs\nSummer Analyst, 2025');assert.equal(p.score,30);assert.equal(p.max,30);assert.match(p.headline,/university/);});
