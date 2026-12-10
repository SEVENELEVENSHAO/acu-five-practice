import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MERIDIANS,byId,saam,CLOCK,hePartner,opposite,GATES,nativePoint} from '../data.js';
import {QUESTIONS,checkAnswer,choicesFor} from '../questions.js';
import {freshProgress,recordResult,readProgress,saveProgress,validProgress,mergeProgress} from '../storage.js';

test('twelve channels, sixty unique Five-Shu points, and twelve yuan points',()=>{
 assert.equal(MERIDIANS.length,12);
 const points=MERIDIANS.flatMap(m=>m.points);
 assert.equal(points.length,60);assert.equal(new Set(points.map(p=>p.code)).size,60);
 assert.deepEqual(byId('PC').points.map(p=>p.code),['PC9','PC8','PC7','PC5','PC3']);
 assert.deepEqual(byId('TE').points.map(p=>p.code),['TE1','TE2','TE3','TE6','TE10']);
 assert.equal(nativePoint(byId('LU')).code,'LU8');assert.equal(byId('LU').yuan.code,'LU9');
 assert.equal(nativePoint(byId('GB')).code,'GB41');assert.equal(byId('GB').yuan.code,'GB40');
});
test('all 24 Saam formulas preserve previous AcuGuide formulas',()=>{
 const old=JSON.parse(readFileSync(new URL('./previous-saam-fixture.json',import.meta.url),'utf8'));
 const codes=list=>list.map(p=>typeof p==='string'?p.split(' ')[1]:p.code).sort();
 for(const m of MERIDIANS){const original=old.find(r=>r.code===m.id);assert.ok(original);for(const [kind,key]of [['正格','jeong'],['胜格','seung']])for(const action of ['plus','minus'])assert.deepEqual(codes(saam(m,kind)[action]),codes(original[key][action]),`${m.id} ${kind} ${action}`);}
});
test('24 directed gate pairs exactly match PDF page 5',()=>{
 const expected={LU:['BL','GB'],LI:['KI','LR'],ST:['HT','PC'],SP:['SI','TE'],HT:['ST','GB'],SI:['SP','LR'],BL:['LU','PC'],KI:['LI','TE'],PC:['ST','BL'],TE:['SP','KI'],GB:['LU','HT'],LR:['LI','SI']};
 assert.equal(GATES.length,24);assert.equal(new Set(GATES.map(g=>g.primary+'>'+g.secondary)).size,24);
 for(const [id,partners]of Object.entries(expected))assert.deepEqual(GATES.filter(g=>g.primary===id).map(g=>g.secondary).sort(),partners.sort());
 for(const g of GATES){const a=byId(g.primary),b=byId(g.secondary);assert.notEqual(a.limb,b.limb);assert.notEqual(a.yinYang,b.yinYang);assert.notEqual(a.circuit,b.circuit);}
});
test('Liuhe and midnight-noon partner lists remain distinct',()=>{
 const he={GB:'LR',LU:'TE',LI:'PC',ST:'KI',SP:'BL',HT:'SI'};
 const opp={GB:'HT',LR:'SI',LU:'BL',LI:'KI',ST:'PC',SP:'TE'};
 for(const [id,partner]of Object.entries(he))assert.equal(hePartner(CLOCK.find(c=>c.id===id)).id,partner);
 for(const [id,partner]of Object.entries(opp))assert.equal(opposite(CLOCK.find(c=>c.id===id)).id,partner);
});
test('every question has unique id, four unique options and accepts its own answer',()=>{
 assert.equal(QUESTIONS.length,518);assert.equal(new Set(QUESTIONS.map(q=>q.id)).size,518);
 for(const q of QUESTIONS){assert.ok(checkAnswer(q,q.answer),q.id);assert.ok(!checkAnswer(q,''));assert.ok(!checkAnswer(q,'不确定'));const choices=choicesFor(q);assert.equal(choices.length,4,q.id);assert.equal(new Set(choices).size,4,q.id);assert.ok(choices.includes(q.answer));q.ids.forEach(id=>assert.ok(byId(id)));}
});
test('fill answers accept traditional characters, code aliases, pair order and reject near misses',()=>{
 const lu=QUESTIONS.find(q=>q.id==='mother-LU-母-self');
 assert.ok(checkAnswer(lu,'太淵穴'));assert.ok(checkAnswer(lu,'lu9'));assert.ok(!checkAnswer(lu,'太白'));
 const pair=QUESTIONS.find(q=>q.id==='saam-LU-正格-补');
 assert.ok(checkAnswer(pair,'SP3 + LU9'));assert.ok(checkAnswer(pair,'太白、太渊'));assert.ok(!checkAnswer(pair,'SP3+LU8'));
 const kidney=QUESTIONS.find(q=>q.id==='shu-KI-4-name');assert.ok(checkAnswer(kidney,'KD10'));
 const gb=QUESTIONS.find(q=>q.id==='shu-GB-2-name');assert.ok(checkAnswer(gb,'足臨泣'));
});
test('stem conflict uses explicitly qualified kidney version',()=>{
 const q=QUESTIONS.find(q=>q.id==='stems-戊癸-double');
 assert.match(q.prompt,/十天干基础配属/);assert.ok(checkAnswer(q,'ST36+KI10'));assert.ok(!checkAnswer(q,'ST36+PC8'));assert.match(q.explanation,/差异/);
});
test('wrong answer schedules ten minutes, correct resets it, flashcard excludes accuracy',()=>{
 const t=1800000000000;
 let p=recordResult(freshProgress(),'q',false,{now:t});
 assert.equal(p.records.q.due,t+600000);assert.equal(p.records.q.wrong,true);assert.equal(p.attempts,1);assert.equal(p.correct,0);
 p=recordResult(p,'q',true,{now:t+100});assert.equal(p.records.q.wrong,false);assert.equal(p.records.q.due,t+100+86400000);
 p=recordResult(p,'q',true,{now:t+200,flashcard:true});assert.equal(p.attempts,2);assert.equal(p.correct,1);assert.equal(p.records.q.streak,2);assert.equal(p.records.q.due,t+200+3*86400000);assert.ok(validProgress(p));
});
test('corrupt or unavailable local storage does not break practice',()=>{
 const bad={getItem(){throw Error('blocked');},setItem(){throw Error('full');}};
 assert.deepEqual(readProgress(bad),freshProgress());assert.equal(saveProgress(freshProgress(),bad),false);
 assert.equal(validProgress({version:1,records:{},attempts:1,correct:4,days:[]}),false);
 assert.equal(validProgress({...freshProgress(),records:[]} ),false);
});
test('importing backup twice does not inflate counts and preserves newer answers',()=>{
 let a=recordResult(freshProgress(),'q',true,{now:1800000000000});
 const b=recordResult(freshProgress(),'other',false,{now:1800000000100});
 a=mergeProgress(a,b);assert.equal(a.attempts,2);assert.equal(a.correct,1);
 const repeated=mergeProgress(a,b);assert.deepEqual(repeated,a);assert.ok(validProgress(repeated));
 const newer=recordResult(a,'other',true,{now:1800000000200});const merged=mergeProgress(a,newer);assert.equal(merged.records.other.wrong,false);assert.equal(merged.attempts,3);assert.equal(merged.correct,2);
});
