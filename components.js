import {ELEMENTS,PHASE_KEYS,phaseKey,mother,child,controller,controlled,relationPoints} from './data.js';
export const escapeHTML = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const tile = (p,element) => `<span class="point-tile"><b class="${element?'phase-'+phaseKey(element):''}">${p.name}</b><small>${p.code}</small></span>`;
export const title = (kicker,heading,description='') => `<div class="page-heading"><p class="eyebrow">${kicker}</p><h1>${heading}</h1>${description?`<p class="lede">${description}</p>`:''}</div>`;
export const emptyState=(heading,body,action='<a class="button primary" href="#practice">开始练习 →</a>')=>`<section class="empty-state"><span class="empty-symbol" aria-hidden="true">◎</span><h2>${heading}</h2><p>${body}</p>${action}</section>`;
export const moduleBadge=(module)=>`<span class="module-badge">${module}</span>`;
export function elementChart(m) {
 const positions=[[82,160],[240,54],[398,160],[338,324],[142,324]];
 const role=e=>e===m.element?'本经':e===mother(m.element)?'母':e===child(m.element)?'子':e===controller(m.element)?'克我':'我克';
 const edges=[];
 for(let i=0;i<5;i++)for(const step of [1,2]){
  const a=positions[i],b=positions[(i+step)%5],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const active=step===1?((ELEMENTS[i]===mother(m.element)&&ELEMENTS[(i+step)%5]===m.element)||(ELEMENTS[i]===m.element&&ELEMENTS[(i+step)%5]===child(m.element))):ELEMENTS[i]===controller(m.element)||ELEMENTS[i]===m.element;
  edges.push(`<line x1="${a[0]+(b[0]-a[0])*39/d}" y1="${a[1]+(b[1]-a[1])*39/d}" x2="${b[0]-(b[0]-a[0])*46/d}" y2="${b[1]-(b[1]-a[1])*46/d}" class="chart-edge ${step===2?'control':''} ${active?'active':''}" marker-end="url(#arrow)"/>`);
 }
 return `<figure class="element-chart"><svg viewBox="0 0 480 402" role="img" aria-label="${m.name}五行生克：母${mother(m.element)}、子${child(m.element)}、克我${controller(m.element)}、我克${controlled(m.element)}"><defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="context-stroke"/></marker></defs>${edges.join('')}${ELEMENTS.map((e,i)=>`<g class="chart-node phase-${PHASE_KEYS[i]} ${e===m.element?'is-self':''}" transform="translate(${positions[i].join(' ')})"><circle r="34"/><text text-anchor="middle" y="2" class="element-name">${e}</text><text text-anchor="middle" y="21" class="element-role">${role(e)}</text><text text-anchor="middle" y="61" class="node-point">${relationPoints(m,e)[0].name}</text></g>`).join('')}<text x="240" y="206" text-anchor="middle" class="chart-center">${m.short}</text><text x="240" y="228" text-anchor="middle" class="chart-center-small">${m.yinYang}经 · 属${m.element}</text></svg><figcaption><span>实线相生</span><span class="dashed">虚线相克</span><span>穴名为本经对应五行穴</span></figcaption></figure>`;
}
