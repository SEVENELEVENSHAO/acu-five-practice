import {MODULES,MERIDIANS,byId,phaseKey,SOURCES} from './data.js';
import {QUESTIONS,shuffle,choicesFor,checkAnswer} from './questions.js';
import {readProgress,saveProgress,recordResult,validProgress,mergeProgress} from './storage.js';
import {escapeHTML,title,emptyState,elementChart} from './components.js';
import {referencePage,sourcesPage} from './reference.js';
import {learningPage} from './learning.js';

const main=document.querySelector('#main');
let progress=readProgress(),selectedMeridian='LU',session=null,saveFailed=false;
let settings={module:'all',mode:'choice',meridian:'all',count:'10'};
const byQuestion=new Map(QUESTIONS.map(q=>[q.id,q]));
const moduleTitle=id=>MODULES.find(m=>m.id===id)?.title||'综合练习';
const wrongQuestions=()=>QUESTIONS.filter(q=>progress.records[q.id]?.wrong);
const dueQuestions=()=>QUESTIONS.filter(q=>progress.records[q.id] && progress.records[q.id].due<=Date.now());
const mastered=id=>(progress.records[id]?.streak||0)>=2;
const percent=(n,d)=>d?Math.round(n/d*100):0;

function homePage() {
 const seen=Object.keys(progress.records).filter(id=>byQuestion.has(id)).length;
 const learned=QUESTIONS.filter(q=>mastered(q.id)).length;
 return `<section class="hero"><div class="hero-copy"><p class="eyebrow">ACUGUIDE · 五输穴记忆练习</p><h1>循五行，<br>把经穴记在心里。</h1><p class="hero-description">从十二正经到生克配穴，<br>用一次次回忆，串起你的针灸知识。</p><a class="button primary" href="#practice">开始今日练习 <span aria-hidden="true">→</span></a><span class="hero-footnote">每轮10题起 · 选择 / 填空 / 翻卡</span></div><div class="hero-chart">${elementChart(byId('LU'))}<div class="chart-stamp">本 · 母 · 子 · 克我 · 我克</div></div></section><section class="stats-strip" aria-label="学习概况"><div><b>${seen}<small> / ${QUESTIONS.length}</small></b><span>已接触题目</span></div><div><b>${learned}</b><span>连续记对两次</span></div><div><b>${progress.attempts?percent(progress.correct,progress.attempts)+'%':'—'}</b><span>客观答题正确率</span></div><a href="#review"><b>${wrongQuestions().length}<small> 题</small></b><span>待巩固错题 ↗</span></a></section><div class="section-heading"><div><p class="eyebrow">SIX CHAPTERS / 六个专题</p><h2>从一穴，到一张知识网。</h2></div><a href="#reference">打开图谱 ↗</a></div><section class="module-grid" aria-label="练习专题">${MODULES.map(m=>{
 const qs=QUESTIONS.filter(q=>q.module===m.id),known=qs.filter(q=>mastered(q.id)).length;
 return `<article class="module-card"><div class="module-card-top"><span class="chapter-number">${m.number}</span><span class="element-seal phase-${phaseKey(m.element)}">${m.element}</span></div><h3><a href="#learn/${m.id}">${m.title}</a></h3><p>${m.subtitle}</p><div class="module-card-bottom"><span>${m.detail}</span><span aria-hidden="true">↗</span></div><div class="mastery-track" aria-label="掌握进度${percent(known,qs.length)}%"><span style="width:${percent(known,qs.length)}%"></span></div><div class="mastery-caption"><span>${qs.length} 道题</span><span>${known} 题连续记对两次</span></div><div class="module-study-actions"><a href="#learn/${m.id}">学习总结 →</a><a href="#practice/${m.id}">开始练习 ↗</a></div></article>`;}).join('')}</section><section class="daily-note"><span class="note-glyph" aria-hidden="true">记</span><div><h3>先辨关系，再记穴名。</h3><p>五输穴和原穴、生克关系与六合对经，各有各的规则。答题后的解析会带你走一遍推导。</p></div><a href="#reference/saam">看生克图 →</a></section>`;
}
function setupPage() {
 const available=filterQuestions();
 return `${title('PRACTICE / 记忆练习','把看过的，变成记得的。','选择一个专题，或在综合练习中交错回忆。')}<div class="setup-layout"><form id="practice-form" class="panel practice-form"><fieldset><legend>01 / 练习专题</legend><div class="topic-options">${[{id:'all',title:'综合练习'},...MODULES].map(m=>`<label class="radio-card"><input type="radio" name="module" value="${m.id}" ${settings.module===m.id?'checked':''}><span>${m.title}</span></label>`).join('')}</div></fieldset><fieldset><legend>02 / 回忆方式</legend><div class="mode-options">${[['choice','选择题','四个选项，辨清易混点'],['write','填空题','输入穴名或国际代码'],['flash','翻卡记忆','先回忆，再翻看答案']].map(([id,name,desc])=>`<label class="radio-card mode-card"><input type="radio" name="mode" value="${id}" ${settings.mode===id?'checked':''}><span><b>${name}</b><small>${desc}</small></span></label>`).join('')}</div></fieldset><div class="form-columns"><label>03 / 经脉范围<select name="meridian"><option value="all">全部十二经</option>${MERIDIANS.map(m=>`<option value="${m.id}" ${settings.meridian===m.id?'selected':''}>${m.name} ${m.id}</option>`).join('')}</select></label><label>04 / 每轮题数<select name="count">${[['10','10题 · 轻量练习'],['20','20题 · 多练一轮'],['all','全部符合条件的题']].map(([v,t])=>`<option value="${v}" ${settings.count===v?'selected':''}>${t}</option>`).join('')}</select></label></div><div class="setup-bottom"><span id="available-count">${available.length} 道符合条件的题目</span><button class="button primary" type="submit" ${available.length?'':'disabled'}>开始练习 →</button></div></form><aside class="setup-aside"><span class="paper-label">研习手记</span><h2>让回忆<br>先于答案。</h2><ol><li>先读题，想一遍五行关系。</li><li>确认答案后再看解析。</li><li>记错的题，稍后再遇见。</li></ol><p>填空支持中文穴名、穴位代码；双穴题用“＋”连接，先后顺序均可。</p><a id="setup-study-link" class="setup-study-link" href="#learn${settings.module==='all'?'':'/'+settings.module}">先看${settings.module==='all'?'专题':moduleTitle(settings.module)}学习总结 →</a><a href="#review">待巩固 ${wrongQuestions().length} 题 ↗</a></aside></div>`;
}
function filterQuestions() {return QUESTIONS.filter(q=>(settings.module==='all'||q.module===settings.module)&&(settings.meridian==='all'||q.ids.includes(settings.meridian)));}
function startSession(pool=filterQuestions(),kind='normal') {
 if(!pool.length)return;
 const number=settings.count==='all'?pool.length:Math.min(Number(settings.count),pool.length);
 // Interleave all questions; review is an explicit, separate pool.
 session={questions:shuffle(pool).slice(0,number),index:0,results:[],answered:false,revealed:false,kind,choices:[],selection:null};
 session.choices=choicesFor(session.questions[0]); renderQuiz();
 if(settings.mode!=='write')main.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
}
function renderQuiz() {
 const s=session,q=s.questions[s.index];
 if(!q){renderResults();return;}
 const source=SOURCES[q.source==='mother'?'saam':q.source];
 main.innerHTML=`<section class="quiz-shell"><div class="quiz-top"><button class="text-button" data-action="exit">← 结束本轮</button><span>${moduleTitle(q.module)} · ${settings.mode==='flash'?'翻卡':settings.mode==='write'?'填空':'选择'}</span><b>${s.index+1} <small>/ ${s.questions.length}</small></b></div><div class="quiz-track"><span style="width:${s.index/s.questions.length*100}%"></span></div><div class="question-head"><p class="eyebrow">${s.kind==='wrong'?'错题巩固':s.kind==='due'?'到期复习':'ACTIVE RECALL / 主动回忆'}</p><h1>${q.prompt}</h1><span class="question-hint">${settings.mode==='flash'?'先在心里说出答案，再翻卡核对。':settings.mode==='write'?'穴名或国际代码均可；双穴用 ＋ 连接。':'选择一个答案；也可按数字键 1–4。'}</span></div>${settings.mode==='choice'?`<div class="answer-options">${s.choices.map((a,i)=>`<button data-answer="${i}" class="answer-option ${s.answered?(a===q.answer?'correct':s.selection===i?'incorrect':'dimmed'):''}" ${s.answered?'disabled':''}><span class="answer-letter">${s.answered&&a===q.answer?'✓':s.answered&&s.selection===i?'×':String.fromCharCode(65+i)}</span><span>${escapeHTML(a)}</span></button>`).join('')}</div>`:settings.mode==='write'?`<form id="write-form"><label for="written-answer" class="sr-only">你的答案</label><input id="written-answer" name="answer" autocomplete="off" placeholder="输入你的答案…" value="${escapeHTML(s.typed||'')}" ${s.answered?'disabled':''}><button class="button primary" type="submit" ${s.answered?'disabled':''}>核对答案 →</button></form>`:`<div class="flash-card ${s.revealed?'revealed':''}">${s.revealed?`<span class="eyebrow">参考答案</span><h2>${escapeHTML(q.answer)}</h2>`:`<span class="flash-symbol" aria-hidden="true">？</span><p>答案先留在心里</p><button class="button primary" data-action="reveal">翻看答案 <small>Space</small></button>`}</div>`}${s.answered||(settings.mode==='flash'&&s.revealed)?`<section class="answer-feedback" aria-live="polite"><div class="feedback-status">${settings.mode==='flash'?'<span>自主核对</span>':`<b class="${s.results.at(-1)?.correct?'tonify':'sedate'}">${s.results.at(-1)?.correct?'✓ 回答正确':'↺ 再巩固一次'}</b>`}<strong>${escapeHTML(q.answer)}</strong></div><p>${escapeHTML(q.explanation)}</p><details><summary>题目出处</summary><p>${source?.title||'基础生克配属'} · ${source?.locator||'虚补母，实泻子'}</p></details></section>${settings.mode==='flash'&&!s.answered?`<div class="flash-rating"><button class="button secondary" data-action="forgot">还没记住</button><button class="button primary" data-action="remembered">记住了 ✓</button></div>`:`<div class="next-row"><span>记录已${saveFailed?'暂存于本次会话':'保存到本机'}</span><button class="button primary" data-action="next">${s.index===s.questions.length-1?'查看本轮结果':'下一题'} →</button></div>`}`:''}<p class="quiz-footnote">${settings.mode==='flash'?'翻卡为自评记忆，不计入客观答题正确率。':'解析在作答后显示；错题会自动加入复习。'}</p></section>`;
 if(settings.mode==='write'&&!s.answered)document.querySelector('#written-answer').focus({preventScroll:true});
 if(s.answered)document.querySelector('[data-action="next"]')?.focus({preventScroll:true});
 updateBadge();
}
function answer(correct,extra={}) {
 if(!session||session.answered)return;
 const q=session.questions[session.index];
 session.answered=true;session.results.push({id:q.id,correct});Object.assign(session,extra);
 progress=recordResult(progress,q.id,correct,{flashcard:settings.mode==='flash'});
 saveFailed=!saveProgress(progress);renderQuiz();
}
function renderResults() {
 const s=session,n=s.results.filter(r=>r.correct).length;
 const wrong=s.results.filter(r=>!r.correct).map(r=>byQuestion.get(r.id));
 main.innerHTML=`<section class="result-page"><p class="eyebrow">SESSION COMPLETE / 本轮完成</p><span class="result-seal" aria-hidden="true">习</span><h1>${wrong.length?'再相遇，就会更熟。':'这一轮，记住了。'}</h1><p>${settings.mode==='flash'?'自主回忆':'本轮答题'} ${s.questions.length} 题，${settings.mode==='flash'?'自评记住':'答对'} ${n} 题。</p><div class="result-score"><b>${n}</b><span>/ ${s.questions.length}</span></div><p class="caption">${settings.mode==='flash'?'翻卡自评不计入客观正确率。':'每道题的答题记录已保存。'} ${wrong.length?'未记住的题已加入错题复习。':'连续记对两次的题会在专题进度中标记。'}</p><div class="result-actions">${wrong.length?'<button class="button primary" data-action="retry">重练本轮错题 →</button>':'<button class="button primary" data-action="again">再练一轮 →</button>'}<a class="button secondary" href="#review">查看复习记录</a></div>${wrong.length?`<div class="result-wrongs">${wrong.map(q=>`<details><summary>${escapeHTML(q.prompt)}</summary><b>${escapeHTML(q.answer)}</b><p>${escapeHTML(q.explanation)}</p></details>`).join('')}</div>`:''}<a href="#home" class="text-button">返回研习首页</a></section>`;
 updateBadge();
}
function reviewPage() {
 const wrong=wrongQuestions(),due=dueQuestions();
 return `${title('REVIEW / 错题与复习','把模糊的，再记一遍。','正确后约1、3、7、14、30天复习；记错后约10分钟再见。')}<div class="review-overview"><div><b>${wrong.length}</b><span>待巩固错题</span><button class="button primary" data-action="review-wrong" ${wrong.length?'':'disabled'}>练习错题 →</button></div><div><b>${due.length}</b><span>已到复习时间</span><button class="button secondary" data-action="review-due" ${due.length?'':'disabled'}>开始到期复习 →</button></div><div><b>${progress.days.length}</b><span>累计学习天数</span><p>翻卡自评与答题记录<br>共同决定复习时间。</p></div></div>${wrong.length?`<section class="wrong-list">${wrong.map(q=>`<details><summary><span class="module-badge">${moduleTitle(q.module)}</span><span>${escapeHTML(q.prompt)}</span></summary><p class="correct-answer">${escapeHTML(q.answer)}</p><p>${escapeHTML(q.explanation)}</p><a href="#practice/${q.module}">练习该专题 →</a></details>`).join('')}</section>`:emptyState('暂时没有错题','从一个专题开始，记错的题会出现在这里。')}<section class="backup-panel"><div><h2>把进度留好。</h2><p>记录仅保存在当前浏览器，可导出后在另一台设备导入。</p></div><div class="backup-actions"><button class="button secondary" data-action="export">导出进度</button><label class="button secondary import-button">导入进度<input type="file" id="import-progress" accept="application/json,.json"></label></div><p id="import-status" role="status"></p></section>`;
}
function updateBadge() {
 document.querySelector('#wrong-count').textContent=wrongQuestions().length||'';
 document.querySelector('#storage-warning')?.remove();
 if(saveFailed){const box=document.createElement('p');box.id='storage-warning';box.className='storage-warning';box.setAttribute('role','alert');box.textContent='浏览器未能保存进度。当前会话仍可练习，请在复习页导出备份。';main.prepend(box);}
}
function route() {
 const [page='home',topic]=location.hash.slice(1).split('/');
 session=null;
 document.querySelectorAll('[data-nav]').forEach(a=>{const active=a.dataset.nav===page;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 if(page==='practice') {if(topic&&MODULES.some(m=>m.id===topic))settings.module=topic;main.innerHTML=setupPage();}
 else if(page==='reference')main.innerHTML=referencePage(MODULES.some(m=>m.id===topic)?topic:'shu',selectedMeridian);
 else if(page==='learn')main.innerHTML=learningPage(topic);
 else if(page==='review')main.innerHTML=reviewPage();
 else if(page==='sources')main.innerHTML=sourcesPage();
 else main.innerHTML=homePage();
 updateBadge();window.scrollTo({top:0,behavior:'instant'});
}
main.addEventListener('change',async event=>{
 const target=event.target;
 if(target.closest('#practice-form')){settings={...settings,[target.name]:target.value};const studyLink=document.querySelector('#setup-study-link');if(studyLink){studyLink.href='#learn'+(settings.module==='all'?'':'/'+settings.module);studyLink.textContent='先看'+(settings.module==='all'?'专题':moduleTitle(settings.module))+'学习总结 →';}const form=target.closest('form');const count=filterQuestions().length;form.querySelector('#available-count').textContent=`${count} 道符合条件的题目`;form.querySelector('[type="submit"]').disabled=!count;}
 if(target.id==='import-progress'){
  const status=document.querySelector('#import-status');
  try{
   const file=target.files[0];if(!file)return;if(file.size>2e6)throw new Error('文件太大，请选择本 App 导出的进度文件。');
   const p=JSON.parse(await file.text());if(!validProgress(p))throw new Error('进度文件格式不正确，当前记录未更改。');
   const unknown=Object.keys(p.records).some(id=>!byQuestion.has(id));if(unknown)throw new Error('文件含有无法识别的题目，当前记录未更改。');
   // Merge records by latest attempt, never discard an existing record.
   progress=mergeProgress(progress,p);
   saveFailed=!saveProgress(progress);main.innerHTML=reviewPage();document.querySelector('#import-status').textContent=saveFailed?'已载入，但浏览器未能保存，请导出备份。':'已合并进度；重复记录按最近时间保留。';updateBadge();
  }catch(e){status.textContent=e.message||'读取失败，当前记录未更改。';}
 }
});
main.addEventListener('submit',event=>{
 if(event.target.id==='practice-form'){event.preventDefault();startSession();}
 if(event.target.id==='write-form'){event.preventDefault();const typed=new FormData(event.target).get('answer').trim();if(!typed){document.querySelector('#written-answer').setCustomValidity('先写下你的答案。');document.querySelector('#written-answer').reportValidity();return;}answer(checkAnswer(session.questions[session.index],typed),{typed});}
});
main.addEventListener('input',event=>{if(event.target.id==='written-answer')event.target.setCustomValidity('');});
main.addEventListener('click',event=>{
 const button=event.target.closest('button');if(!button)return;
 if(button.dataset.studyJump){const section=document.getElementById(button.dataset.studyJump);if(section){section.focus({preventScroll:true});section.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}return;}
 if(button.dataset.meridian){selectedMeridian=button.dataset.meridian;const topic=location.hash.split('/')[1]||'shu';main.innerHTML=referencePage(topic,selectedMeridian);main.querySelector(`[data-meridian="${selectedMeridian}"]`).focus({preventScroll:true});return;}
 if(button.dataset.answer!==undefined&&session&&!session.answered){const i=Number(button.dataset.answer);answer(session.choices[i]===session.questions[session.index].answer,{selection:i});return;}
 switch(button.dataset.action){
  case 'exit': route();break;
  case 'reveal': if(session){session.revealed=true;renderQuiz();}break;
  case 'remembered':answer(true);break;
  case 'forgot':answer(false);break;
  case 'next':if(session?.answered){session.index++;session.answered=false;session.revealed=false;session.typed='';session.selection=null;if(session.questions[session.index])session.choices=choicesFor(session.questions[session.index]);renderQuiz();}break;
  case 'retry':{const pool=session.results.filter(r=>!r.correct).map(r=>byQuestion.get(r.id));startSession(pool,'wrong');break;}
  case 'again':startSession();break;
  case 'review-wrong':settings.mode='choice';startSession(wrongQuestions(),'wrong');break;
  case 'review-due':settings.mode='choice';startSession(dueQuestions(),'due');break;
  case 'export':{const blob=new Blob([JSON.stringify(progress,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='五输研习-学习进度.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);break;}
 }
});
document.addEventListener('keydown',event=>{
 if(!session||!session.questions[session.index]||event.ctrlKey||event.altKey||event.metaKey||event.target.matches('input,textarea,select'))return;
 if(settings.mode==='choice'&&!session.answered&&['1','2','3','4'].includes(event.key)){event.preventDefault();main.querySelector(`[data-answer="${Number(event.key)-1}"]`)?.click();}
 if(settings.mode==='flash'&&!session.revealed&&event.code==='Space'){event.preventDefault();main.querySelector('[data-action="reveal"]')?.click();}
});
document.addEventListener('click',event=>{
 const link=event.target.closest('a[href^="#"]');
 if(link?.getAttribute('href')==='#main'){event.preventDefault();main.focus();return;}
 if(link && link.getAttribute('href')===location.hash && location.hash!=='#main'){event.preventDefault();route();}
});
window.addEventListener('hashchange',route);
route();
