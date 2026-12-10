export const ELEMENTS = ['木','火','土','金','水'];
export const PHASE_KEYS = ['wood','fire','earth','metal','water'];
export const SHU = ['井','荥','输','经','合'];
export const mother = e => ELEMENTS[(ELEMENTS.indexOf(e)+4)%5];
export const child = e => ELEMENTS[(ELEMENTS.indexOf(e)+1)%5];
export const controller = e => ELEMENTS[(ELEMENTS.indexOf(e)+3)%5];
export const controlled = e => ELEMENTS[(ELEMENTS.indexOf(e)+2)%5];
export const phaseKey = e => PHASE_KEYS[ELEMENTS.indexOf(e)];
// Points ordered 井、荥、输、经、合. Source and review boundaries: references/CONTENT.md.
const rows = [
 ['LU','肺','手太阴','阴','手','金','地','辛','太渊 LU9','少商 LU11|鱼际 LU10|太渊 LU9|经渠 LU8|尺泽 LU5'],
 ['LI','大肠','手阳明','阳','手','金','地','庚','合谷 LI4','商阳 LI1|二间 LI2|三间 LI3|阳溪 LI5|曲池 LI11'],
 ['ST','胃','足阳明','阳','足','土','地','戊','冲阳 ST42','厉兑 ST45|内庭 ST44|陷谷 ST43|解溪 ST41|足三里 ST36'],
 ['SP','脾','足太阴','阴','足','土','地','己','太白 SP3','隐白 SP1|大都 SP2|太白 SP3|商丘 SP5|阴陵泉 SP9'],
 ['HT','心','手少阴','阴','手','火','天','丁','神门 HT7','少冲 HT9|少府 HT8|神门 HT7|灵道 HT4|少海 HT3'],
 ['SI','小肠','手太阳','阳','手','火','天','丙','腕骨 SI4','少泽 SI1|前谷 SI2|后溪 SI3|阳谷 SI5|小海 SI8'],
 ['BL','膀胱','足太阳','阳','足','水','天','壬','京骨 BL64','至阴 BL67|足通谷 BL66|束骨 BL65|昆仑 BL60|委中 BL40'],
 ['KI','肾','足少阴','阴','足','水','天','癸','太溪 KI3','涌泉 KI1|然谷 KI2|太溪 KI3|复溜 KI7|阴谷 KI10'],
 ['PC','心包','手厥阴','阴','手','火','人','癸（寄）','大陵 PC7','中冲 PC9|劳宫 PC8|大陵 PC7|间使 PC5|曲泽 PC3'],
 ['TE','三焦','手少阳','阳','手','火','人','壬（寄）','阳池 TE4','关冲 TE1|液门 TE2|中渚 TE3|支沟 TE6|天井 TE10'],
 ['GB','胆','足少阳','阳','足','木','人','甲','丘墟 GB40','足窍阴 GB44|侠溪 GB43|足临泣 GB41|阳辅 GB38|阳陵泉 GB34'],
 ['LR','肝','足厥阴','阴','足','木','人','乙','太冲 LR3','大敦 LR1|行间 LR2|太冲 LR3|中封 LR4|曲泉 LR8']
];
export const parsePoint = text => {const [name,code]=text.split(' ');return {name,code};};
export const MERIDIANS = rows.map(([id,name,full,yinYang,limb,element,circuit,stem,yuan,points])=>({
 id,name:name+'经',short:name,full:full+name+'经',yinYang,limb,element,circuit,stem,yuan:parsePoint(yuan),
 points:points.split('|').map((p,i)=>({...parsePoint(p),shu:SHU[i],element:(yinYang==='阴'?ELEMENTS:['金','水','木','火','土'])[i]}))
}));
export const byId = id => MERIDIANS.find(m=>m.id===id);
export const pointAt = (m,e) => m.points.find(p=>p.element===e);
export const nativePoint = m => pointAt(m,m.element);
// Same-polarity representative channels, preserving the previous app's convention for 火.
export function related(m,e) {return MERIDIANS.find(r=>r.element===e && r.yinYang===m.yinYang && !['PC','TE'].includes(r.id));}
export function relationPoints(m,e) {const r=related(m,e);return [pointAt(m,e),nativePoint(r)];}
export function saam(m,kind) {
 const plusE=kind==='正格'?mother(m.element):controller(m.element);
 const minusE=kind==='正格'?controller(m.element):child(m.element);
 return {plus:relationPoints(m,plusE),minus:relationPoints(m,minusE),plusE,minusE};
}
export const CLOCK = [
 ['子','23:00–01:00','GB'],['丑','01:00–03:00','LR'],['寅','03:00–05:00','LU'],['卯','05:00–07:00','LI'],
 ['辰','07:00–09:00','ST'],['巳','09:00–11:00','SP'],['午','11:00–13:00','HT'],['未','13:00–15:00','SI'],
 ['申','15:00–17:00','BL'],['酉','17:00–19:00','KI'],['戌','19:00–21:00','PC'],['亥','21:00–23:00','TE']
].map(([branch,hours,id],i)=>({branch,hours,id,index:i}));
export const HE_PAIRS = [[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]];
export const hePartner = c => CLOCK[HE_PAIRS.find(pair=>pair.includes(c.index)).find(i=>i!==c.index)];
export const opposite = c => CLOCK[(c.index+6)%12];
// PDF physical page 5: 24 directed rows, including the primary/secondary distinction.
export const GATE_PAIRS = [['LU','GB'],['LI','LR'],['ST','PC'],['SP','TE'],['HT','GB'],['SI','LR'],['BL','PC'],['KI','TE'],['LU','BL'],['LI','KI'],['ST','HT'],['SP','SI']];
export const GATES = GATE_PAIRS.flatMap(([a,b],i)=>[{id:`gate-${i}-a`,primary:a,secondary:b},{id:`gate-${i}-b`,primary:b,secondary:a}]);
export const GATE_ORDER = [
 {period:'11:00–13:00',steps:['印堂','百会','四关']},
 {period:'13:00–23:00',steps:['四关','印堂','百会']},
 {period:'23:00–01:00',steps:['百会','印堂','四关']},
 {period:'01:00–11:00',steps:['四关','百会','印堂']}
];
export const STEM_PAIRS = [
 {stems:'甲己',element:'土',ids:['GB','SP']}, {stems:'乙庚',element:'金',ids:['LR','LI']},
 {stems:'丙辛',element:'水',ids:['SI','LU']}, {stems:'丁壬',element:'木',ids:['HT','BL']},
 {stems:'戊癸',element:'火',ids:['ST','KI']}
];
export const MODULES = [
 {id:'shu',number:'01',title:'五输穴',subtitle:'井荥输经合，阴木阳金起。',detail:'60穴 · 穴名、五行与类别',element:'木'},
 {id:'mother',number:'02',title:'子母补泻',subtitle:'虚则补其母，实则泻其子。',detail:'本经母子穴 · 他经本穴',element:'土'},
 {id:'saam',number:'03',title:'舍岩生克',subtitle:'本、母、子、克我与我克。',detail:'正格／胜格 · 四穴配伍',element:'火'},
 {id:'clock',number:'04',title:'时辰与对经',subtitle:'十二时辰，六合与子午相对。',detail:'时辰记忆 · 两种配对分开练',element:'水'},
 {id:'gates',number:'05',title:'二十四关',subtitle:'原穴相配，分清主穴与次穴。',detail:'12组配对 · 24个有序组合',element:'金'},
 {id:'stems',number:'06',title:'五门十变',subtitle:'天干相合，互合与化合。',detail:'纳干歌 · 单变／双变 · 本穴',element:'木'}
];
export const SOURCES = {
 shu:{title:'五输穴基础表',locator:'十二经五输穴与阴井木、阳井金配属',url:'https://m.dayi.org.cn/term/800850'},
 saam:{title:'朝医舍岩针法学术思想研究探析',locator:'《亚太传统医药》2021，17(11)：24–26；配穴沿用旧版并按生克复核',url:'https://www.aptm.com.cn/CN/10.11954/ytctyy.202111007'},
 clock:{title:'《针灸大成》卷五',locator:'十二经纳地支歌；六合与相对按地支关系映射',url:'https://ctext.org/wiki.pl?chapter=723936&if=gb'},
 gates:{title:'24 gates.pdf',locator:'用户课程资料，PDF第3页配对原则、第4页12组配对、第5页有序表与时段图'},
 stems:{title:'针灸中的五门十变法.docx',locator:'用户提供的文章；天干五合、纳干歌、互合与化合取穴各节'}
};
