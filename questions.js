import {MERIDIANS, ELEMENTS, SHU, mother, child, controller, controlled, byId, related, pointAt, nativePoint, saam, CLOCK, hePartner, opposite, GATES, STEM_PAIRS} from './data.js';

const label = p => `${p.name} ${p.code}`;
const pointNames = MERIDIANS.flatMap(m=>m.points.map(label));
const yuanNames = MERIDIANS.map(m=>label(m.yuan));
const meridianNames = MERIDIANS.map(m=>m.name);
const pointAliases = p => [p.name,p.name+'穴',p.code,label(p)];
const pairLabel = points => points.map(label).join(' ＋ ');
const pairAliases = points => {
 const [a,b]=points;
 return pointAliases(a).flatMap(x=>pointAliases(b).flatMap(y=>[`${x}+${y}`,`${y}+${x}`]));
};
const questions=[];
function add(module,id,prompt,answer,pool,explanation,ids=[],aliases=[],source=module) {
 questions.push({module,id:`${module}-${id}`,prompt,answer,pool:[...new Set([answer,...pool])],explanation,ids,aliases:[answer,...aliases],source});
}
for (const m of MERIDIANS) {
 for (const [i,p] of m.points.entries()) {
  add('shu',`${m.id}-${i}-name`,`${m.name}的${p.shu}穴是哪一穴？`,label(p),pointNames,`${m.full}属${m.element}，${p.name}为${p.shu}穴，五行属${p.element}。`,[m.id],pointAliases(p));
  add('shu',`${m.id}-${i}-element`,`${p.name} ${p.code} 的五行属性是什么？`,p.element,ELEMENTS,`${m.yinYang}经按井荥输经合依次配${m.points.map(x=>x.element).join('、')}；${p.name}为${p.shu}${p.element}穴。`,[m.id]);
  add('shu',`${m.id}-${i}-shu`,`${p.name} ${p.code} 属于哪一类五输穴？`,p.shu,SHU,`${p.name}是${m.name}的${p.shu}穴，属${p.element}。`,[m.id],[p.shu+'穴',...(p.shu==='输'?['俞','腧','俞穴','腧穴']:[])]);
 }
 for (const [kind,e,action] of [['母',mother(m.element),'补'],['子',child(m.element),'泻']]) {
  const p=pointAt(m,e),r=related(m,e),rp=nativePoint(r);
  add('mother',`${m.id}-${kind}-self`,`${m.name}属${m.element}，本经${action}${kind}穴是哪一穴？`,label(p),pointNames,`${m.element}的${kind}行为${e}，取本经${e}穴${p.name}。本经法与他经法分开记忆。`,[m.id],pointAliases(p));
  add('mother',`${m.id}-${kind}-other`,`${m.name}${action}${kind}：按同阴阳的他经本穴法，取哪一穴？`,label(rp),pointNames,`同属${m.yinYang}经的${r.name}属${e}，其本穴为${rp.name} ${rp.code}。`,[m.id,r.id],pointAliases(rp));
 }
 for (const [role,e] of [['母',mother(m.element)],['子',child(m.element)],['克我',controller(m.element)],['我克',controlled(m.element)]]) {
  const r=related(m,e),p=pointAt(m,e),rp=nativePoint(r);
  const logic=role==='克我'?`${e}克${m.element}`:role==='我克'?`${m.element}克${e}`:role==='母'?`${e}生${m.element}`:`${m.element}生${e}`;
  add('saam',`${m.id}-${role}-meridian`,`${m.name}属${m.element}，同阴阳的“${role}经”是哪条？`,r.name,meridianNames,`${logic}，故选同属${m.yinYang}经的${r.name}。本题按五行关系辨经。`,[m.id,r.id],[r.short,r.id,r.full]);
  add('saam',`${m.id}-${role}-point`,`${m.name}的“${role}”五行属${e}：本经对应穴是哪一穴？`,label(p),pointNames,`${logic}。本经${e}穴为${p.name}；对应他经本穴为${r.name}${rp.name}。${role==='我克'?'“我克”供关系辨识，不自动加入正格或胜格。':''}`,[m.id],pointAliases(p));
 }
 for (const kind of ['正格','胜格']) {
  const f=saam(m,kind);
  for (const [action,points] of [['补',f.plus],['泻',f.minus]]) {
   const combos=MERIDIANS.map(r=>pairLabel(saam(r,kind)[action==='补'?'plus':'minus']));
   add('saam',`${m.id}-${kind}-${action}`,`${m.name}${kind}应${action}哪两个穴？`,pairLabel(points),combos,`${kind==='正格'?'正格：补母、泻克我。':'胜格：补克我、泻子。'}本经与同阴阳他经各取一穴：补${pairLabel(f.plus)}；泻${pairLabel(f.minus)}。`,[m.id],pairAliases(points));
  }
 }
 const c=CLOCK.find(c=>c.id===m.id);
 add('clock',`${m.id}-hour`,`${m.name}对应哪个时辰？`,`${c.branch}时 ${c.hours}`,CLOCK.map(x=>`${x.branch}时 ${x.hours}`),`${m.name}对应${c.branch}时（${c.hours}）；这是时辰与经脉的传统对应表。`,[m.id],[c.branch,c.branch+'时',c.hours,c.hours.replaceAll(':00','')]);
 add('clock',`${m.id}-meridian`,`${c.branch}时（${c.hours}）对应哪条经脉？`,m.name,meridianNames,`${c.branch}时对应${m.full}。`,[m.id],[m.short,m.id,m.full]);
 for (const [kind,partner] of [['六合',hePartner(c)],['子午相对',opposite(c)]]) {
  const r=byId(partner.id);
  add('clock',`${m.id}-${kind}`,`${m.name}（${c.branch}时）的${kind}经是哪条？`,r.name,meridianNames,`${kind==='六合'?`${c.branch}${partner.branch}六合`:`${c.branch}${partner.branch}相对，间隔六个时辰（12小时）`}，对应${m.name}与${r.name}。六合与子午相对是两套配对。`,[m.id,r.id],[r.short,r.id,r.full]);
 }
}
for (const g of GATES) {
 const a=byId(g.primary),b=byId(g.secondary);
 // Each primary has two partners: name the target circuit to make the answer unique.
 add('gates',g.id,`以${a.yuan.name} ${a.yuan.code}为主穴，配“${b.circuit}”部回路的次穴，应选哪一穴？`,label(b.yuan),yuanNames,`主：${a.name}${label(a.yuan)}（${a.circuit}部）；次：${b.name}${label(b.yuan)}（${b.circuit}部）。手足相反、阴阳相反、所属回路不同。来源：24 gates.pdf 第5页。`,[a.id,b.id],pointAliases(b.yuan));
}
for (const m of MERIDIANS) {
 add('gates',`${m.id}-yuan`,`${m.name}用于24关配对的原穴是哪一穴？`,label(m.yuan),yuanNames,`${m.name}原穴为${label(m.yuan)}。24关使用原穴；阳经原穴与输穴不能混淆。`,[m.id],pointAliases(m.yuan));
}
for (const s of STEM_PAIRS) {
 const [a,b]=s.ids.map(byId),points=[nativePoint(a),nativePoint(b)];
 add('stems',`${s.stems}-element`,`${s.stems}相合，合化哪一行？`,s.element,ELEMENTS,`${s.stems}合化${s.element}。天干本身的五行与合化后的五行分开记忆。`,s.ids);
 for (const [m,r] of [[a,b],[b,a]]) {
  const p=nativePoint(r);
  add('stems',`${m.id}-partner`,`${m.stem}配${m.name}，互合的另一条经是哪条？`,r.name,meridianNames,`${s.stems}相合，对应${a.name}与${b.name}。`,[m.id,r.id],[r.short,r.id,r.full]);
  add('stems',`${m.id}-point`,`${m.name}按互合取穴法，配对经的基础本穴是哪一穴？`,label(p),pointNames,`${s.stems}相合，取${r.name}本穴${label(p)}。此题考基础本穴，不含文中井穴补泻替代规则。`,[m.id,r.id],pointAliases(p));
 }
 add('stems',`${s.stems}-double`,`按十天干基础配属，${s.stems}合化${s.element}的两个本穴是哪两个？`,pairLabel(points),STEM_PAIRS.map(t=>pairLabel(t.ids.map(id=>nativePoint(byId(id))))),`${s.stems}对应${a.name}、${b.name}，基础本穴为${pairLabel(points)}。戊癸题采用正文纳干歌的癸肾；文章“双变”示例另写心包劳宫，差异见资料校核。`,s.ids,pairAliases(points));
}
for (const m of MERIDIANS) {
 const p=nativePoint(m);
 add('stems',`${m.id}-native`,`${m.name}属${m.element}，与本经五行相同的“本穴”是哪一穴？`,label(p),pointNames,`${p.name}是${m.name}的${p.shu}${p.element}穴，与本经五行一致。本穴与原穴是不同概念。`,[m.id],pointAliases(p));
}
for (const e of ELEMENTS) {
 for (const [kind,target] of [['虚',mother(e)],['实',child(e)]]) {
  add('stems',`${e}-${kind}-single`,`${e}行${kind}证，化合取穴“单变”应${kind==='虚'?'补':'泻'}哪一行？`,target,ELEMENTS,`按虚补母、实泻子：${e}的${kind==='虚'?'母':'子'}为${target}。单变取所需五行经脉的本穴，双变再以天干合化配出该行。`,[]);
  const s=STEM_PAIRS.find(s=>s.element===target);
  add('stems',`${e}-${kind}-double`,`${e}行${kind}证，双变需以哪一组天干合化${target}？`,s.stems,STEM_PAIRS.map(s=>s.stems),`${kind==='虚'?'补母':'泻子'}需${target}行，故以${s.stems}合化${target}。`,s.ids,[s.stems+'合',s.stems+'合化'+target]);
 }
}
export const QUESTIONS = questions;

export function shuffle(items, random=Math.random) {
 const result=[...items];
 for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
 return result;
}
export function choicesFor(q, random=Math.random) {
 return shuffle([q.answer,...shuffle(q.pool.filter(s=>s!==q.answer),random).slice(0,3)],random);
}
const traditional = {'陰':'阴','陽':'阳','經':'经','膽':'胆','腎':'肾','腸':'肠','膀':'膀','沖':'冲','衝':'冲','澤':'泽','淵':'渊','際':'际','竅':'窍','隱':'隐','兌':'兑','谿':'溪','崑':'昆','溜':'溜','復':'复','湧':'涌','間':'间','關':'关','門':'门','勞':'劳','宮':'宫','輸':'输','滎':'荥','臨':'临','泣':'泣','絡':'络','脾':'脾'};
export function normalizeAnswer(text) {
 return String(text).normalize('NFKC').replace(/[陰陽經膽腎腸沖衝澤淵際竅隱兌谿崑復湧間關門勞宮輸滎臨絡]/g,c=>traditional[c]||c).toUpperCase()
  .replace(/(?:KID|KD)(?=\d)/g,'KI').replace(/(?:LIV|LV)(?=\d)/g,'LR').replace(/UB(?=\d)/g,'BL').replace(/(?:SJ|TB)(?=\d)/g,'TE')
  .replace(/[\s＋+、，,。./／·:：;；()（）\-–—]/g,'');
}
export const checkAnswer = (q,text) => !!normalizeAnswer(text) && q.aliases.some(a=>normalizeAnswer(a)===normalizeAnswer(text));
