import test from 'node:test';
import assert from 'node:assert/strict';
import {showCvExample} from '../home-cv-example.mjs';
test('illustrative ring requires confirmed logged-out identity with no own assessment',()=>{
 assert.equal(showCvExample({signedIn:false,report:null},401),true);
 for(const status of [200,403,429,500,undefined])assert.equal(showCvExample({signedIn:false},status),false);
 assert.equal(showCvExample({signedIn:true},401),false);
 assert.equal(showCvExample(null,401),false);
 assert.equal(showCvExample({signedIn:false,hasOwnAssessment:true},401),false);
 assert.equal(showCvExample({signedIn:false,report:{url:'/result'}},401),false);
});
