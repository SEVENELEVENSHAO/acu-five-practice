const KEY='acu-five-practice-v1';
const DAY=86400000;
export const freshProgress=()=>({version:1,records:{},attempts:0,correct:0,days:[]});
export function readProgress(storage) {
 try {const p=JSON.parse((storage??globalThis.localStorage).getItem(KEY));return validProgress(p)?p:freshProgress();} catch {return freshProgress();}
}
export function validProgress(p) {
 return !!p && p.version===1 && Number.isInteger(p.attempts) && p.attempts>=0 && Number.isInteger(p.correct) && p.correct>=0 && p.correct<=p.attempts && Array.isArray(p.days) && p.days.every(x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)) && p.records && typeof p.records==='object' && !Array.isArray(p.records) && Object.values(p.records).every(r=>r && typeof r.wrong==='boolean' && Number.isInteger(r.streak) && r.streak>=0 && Number.isInteger(r.seen) && r.seen>=0 && Number.isInteger(r.attempts) && r.attempts>=0 && Number.isInteger(r.correct) && r.correct>=0 && r.correct<=r.attempts && Number.isFinite(r.due) && Number.isFinite(r.last)) && Object.values(p.records).reduce((n,r)=>n+r.attempts,0)===p.attempts && Object.values(p.records).reduce((n,r)=>n+r.correct,0)===p.correct;
}
export function saveProgress(p,storage) {try{(storage??globalThis.localStorage).setItem(KEY,JSON.stringify(p));return true;}catch{return false;}}
export function recordResult(progress,id,isCorrect,{flashcard=false,now=Date.now()}={}) {
 const p=structuredClone(progress),old=p.records[id]||{streak:0,seen:0,wrong:false};
 const streak=isCorrect?old.streak+1:0;
 p.records[id]={streak,seen:old.seen+1,attempts:(old.attempts||0)+(flashcard?0:1),correct:(old.correct||0)+(!flashcard&&isCorrect?1:0),wrong:!isCorrect,due:now+(isCorrect?[1,3,7,14,30][Math.min(streak-1,4)]*DAY:10*60000),last:now};
 if(!flashcard){p.attempts++;if(isCorrect)p.correct++;}
 const d=new Date(now),day=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 if(!p.days.includes(day))p.days.push(day);
 return p;
}
export function mergeProgress(current,incoming) {
 const p=structuredClone(current);
 for(const [id,r] of Object.entries(incoming.records))if(!p.records[id]||r.last>p.records[id].last)p.records[id]=structuredClone(r);
 p.attempts=Object.values(p.records).reduce((n,r)=>n+r.attempts,0);
 p.correct=Object.values(p.records).reduce((n,r)=>n+r.correct,0);
 p.days=[...new Set([...current.days,...incoming.days])].sort();
 return p;
}
