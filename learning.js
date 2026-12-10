import {
  MODULES, MERIDIANS, ELEMENTS, SHU, byId, phaseKey, mother, child,
  controller, controlled, related, pointAt, nativePoint, saam,
  CLOCK, HE_PAIRS, opposite, hePartner, GATE_PAIRS, STEM_PAIRS, SOURCES
} from './data.js';
import { title, escapeHTML } from './components.js';

const pointText = p => `${p.name} <small>${p.code}</small>`;
const pointPair = points => points.map(pointText).join(' ＋ ');
const badges = elements => elements.map(e => `<span class="phase-tag phase-${phaseKey(e)}">${e}</span>`).join('<span aria-hidden="true">→</span>');

function table(caption, headers, rows) {
  return `<p class="study-table-hint">${caption} <span>窄屏可左右滑动表格</span></p>
    <div class="table-scroll study-table-wrap" role="region" aria-label="${caption}" tabindex="0">
      <table class="study-table"><caption class="sr-only">${caption}</caption>
        <thead><tr>${headers.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead>
        <tbody>${rows.map(row => `<tr>${row.map((cell, i) => i === 0 ? `<th scope="row">${cell}</th>` : `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </div>`;
}

const SUMMARIES = {
  shu: {
    heading: '先记次序，再配五行。',
    introduction: '十二条正经各有井、荥、输、经、合五类穴，共60穴。把穴名、五输类别与五行属性放在同一条记忆线上。',
    mnemonic: '井、荥、输、经、合；阴井木，阳井金。',
    steps: [
      ['辨阴阳', '先确认经脉属阴还是属阳，决定井穴从哪一行开始。'],
      ['排五行', '阴经从木起，阳经从金起，均按相生次序排列五个五行。'],
      ['对穴名', '将每经五穴按井、荥、输、经、合的顺序逐个对应。']
    ],
    content() {
      return `<div class="study-sequences"><div><b>阴经</b>${badges(ELEMENTS)}</div><div><b>阳经</b>${badges(['金','水','木','火','土'])}</div></div>
        ${table('十二经五输穴总表', ['经脉', ...SHU.map(s => `${s}穴`)], MERIDIANS.map(m => [
          `${m.name}<small>${m.yinYang}经 · ${m.element}</small>`,
          ...m.points.map(p => `${pointText(p)}<span class="study-cell-note">${p.element}</span>`)
        ]))}`;
    },
    exampleTitle: '以肺经为例：为什么太渊是输土穴？',
    example: [
      '肺经为阴经，五输穴的五行顺序是木、火、土、金、水。',
      '井、荥、输、经、合中，“输”位于第三位，对应土。',
      '肺经第三个五输穴是太渊 LU9，因此记为“太渊，输穴，属土”。'
    ],
    pitfalls: [
      ['经脉五行 ≠ 每个穴的五行', '肺经属金，但其五输穴仍分属木、火、土、金、水。'],
      ['本穴 ≠ 原穴', '肺经本穴为经渠 LU8（金），原穴为太渊 LU9；胆经本穴为足临泣 GB41，原穴为丘墟 GB40。'],
      ['五输类别与五行要成对记', '太渊是输土穴，尺泽是合水穴；不能只记一个“土”或“水”。']
    ],
    recall: [
      ['阴经与阳经的五输五行分别如何排列？', '阴经：木火土金水；阳经：金水木火土。'],
      ['肺经的经穴与合穴分别是谁？', '经穴为经渠 LU8，属金；合穴为尺泽 LU5，属水。'],
      ['三焦经的五输穴能按次序背出来吗？', '关冲 TE1、液门 TE2、中渚 TE3、支沟 TE6、天井 TE10。']
    ],
    source: 'shu'
  },
  mother: {
    heading: '先找母子，再分本经、他经。',
    introduction: '从所学经脉的五行出发，找出生我之母、我生之子，再分别识别本经对应五行穴与同阴阳他经本穴。',
    mnemonic: '生我者母，我生者子；虚则补母，实则泻子。',
    steps: [
      ['定本行', '确认目标经脉的五行，而不是先凭穴名猜答案。'],
      ['找母子', '顺相生次序往前一位为母，往后一位为子。'],
      ['分两法', '本经法取本经的母穴或子穴；本 App 的他经法取同阴阳母经或子经的本穴。']
    ],
    content() {
      return `${table('五行母子速查', ['本行', '母：生我', '子：我生'], ELEMENTS.map(e => [e, mother(e), child(e)]))}
        ${table('十二经子母穴对照', ['经脉', '本经母穴', '他经母经本穴', '本经子穴', '他经子经本穴'], MERIDIANS.map(m => [
          `${m.name}<small>属${m.element}</small>`, pointText(pointAt(m, mother(m.element))),
          `${related(m, mother(m.element)).name}<br>${pointText(nativePoint(related(m, mother(m.element))))}`,
          pointText(pointAt(m, child(m.element))),
          `${related(m, child(m.element)).name}<br>${pointText(nativePoint(related(m, child(m.element))))}`
        ]))}`;
    },
    exampleTitle: '以肺金为例：母土、子水怎么找？',
    example: [
      '土生金，所以肺金之母为土；金生水，所以肺金之子为水。',
      '本经法：肺经土穴太渊 LU9为母穴，水穴尺泽 LU5为子穴。',
      '同阴阳他经法：脾经属土，其本穴太白 SP3对应母；肾经属水，其本穴阴谷 KI10对应子。'
    ],
    pitfalls: [
      ['“母穴”与“母经本穴”要分开', '肺经母穴是太渊，母经本穴是脾经太白。题干说本经或他经时，应先辨清。'],
      ['代表经按同阴阳选', '阴经配阴经、阳经配阳经。本 App 的火代表经沿用心经与小肠经。'],
      ['子母法与舍岩四穴式分层记', '这里先掌握母子取穴；舍岩正格／胜格还要加入克我关系。']
    ],
    recall: [
      ['肝木的母行与子行分别是什么？', '母为水，子为火；水生木，木生火。'],
      ['脾经本经补母穴是哪一穴？', '脾土之母为火，本经荥火穴大都 SP2。'],
      ['胆经本经泻子穴是哪一穴？', '胆木之子为火，本经经火穴阳辅 GB38。']
    ],
    source: 'saam'
  },
  saam: {
    heading: '生克分清，四穴便有线索。',
    introduction: '先把“本、母、子、克我、我克”放在同一张五行关系表里，再将正格与胜格各自的两组穴分开记忆。',
    mnemonic: '正格补母、泻克我；胜格补克我、泻子。',
    steps: [
      ['认五种关系', '本为目标经脉；生我为母、我生为子、克我的为克我、我克的为我克。'],
      ['定正格或胜格', '正格记补母与泻克我；胜格记补克我与泻子。'],
      ['每组找两穴', '按本 App 沿用的四穴式，本经取对应五行穴，同阴阳他经取该经本穴。']
    ],
    content() {
      return `${table('五行五种关系', ['本', '母', '子', '克我', '我克'], ELEMENTS.map(e => [e, mother(e), child(e), controller(e), controlled(e)]))}
        <div class="study-formula-rules"><div><span>虚 · 正格</span><strong>补母 ＋ 泻克我</strong></div><div><span>实 · 胜格</span><strong>补克我 ＋ 泻子</strong></div></div>
        ${table('十二经正格与胜格总表', ['经脉', '正格 · 补', '正格 · 泻', '胜格 · 补', '胜格 · 泻'], MERIDIANS.map(m => {
          const z = saam(m, '正格'), s = saam(m, '胜格');
          return [m.name, pointPair(z.plus), pointPair(z.minus), pointPair(s.plus), pointPair(s.minus)];
        }))}`;
    },
    exampleTitle: '以肺经正格为例，逐组推导',
    example: [
      '肺属金：土生金，母为土；火克金，克我为火。',
      '补母组：本经土穴太渊 LU9 ＋ 同阴阳脾经本穴太白 SP3。',
      '泻克我组：本经火穴鱼际 LU10 ＋ 同阴阳心经本穴少府 HT8。',
      '若换为胜格：补克我组仍为鱼际、少府；泻子组则为尺泽 LU5、阴谷 KI10。'
    ],
    pitfalls: [
      ['克我与我克方向相反', '对肺金而言，火克金，所以火是克我；金克木，所以木是我克。'],
      ['我克不自动加入四穴式', '“我克”用于完整辨识生克关系；本 App 的正格／胜格只按上列规则取组。'],
      ['分清代表经与本经', '火的他经代表沿用心经／小肠经；练心包、三焦时，本经五行穴仍取各自经上的穴位。']
    ],
    recall: [
      ['脾土的克我与我克各是什么？', '克我为木，因木克土；我克为水，因土克水。'],
      ['肝经正格的补穴组是什么？', '曲泉 LR8 ＋ 阴谷 KI10，同属水，取补母组。'],
      ['正格与胜格中，“克我”组的补泻有什么变化？', '正格泻克我，胜格补克我。']
    ],
    source: 'saam'
  },
  clock: {
    heading: '先排十二时辰，再辨两种对经。',
    introduction: '先建立时辰、时间与经脉的一一对应，再分别记六合配对与子午相对。两套关系都可从时辰表中核对。',
    mnemonic: '肺寅大卯胃辰宫，脾巳心午小未中。\n申胱酉肾心包戌，亥焦子胆丑肝通。',
    steps: [
      ['排时辰', '子丑寅卯辰巳午未申酉戌亥；每个时辰对应两个小时。'],
      ['配经脉', '依纳地支歌将十二条经脉依次放回时辰表。'],
      ['分两套配对', '六合按固定六组地支相合；子午相对按时辰相隔六位，即12小时。']
    ],
    content() {
      const pairRow = (a, b) => [`${a.branch} ↔ ${b.branch}`, `${byId(a.id).name} ↔ ${byId(b.id).name}`];
      return `${table('十二时辰与经脉', ['时辰', '时间', '经脉', '六合经', '子午相对经'], CLOCK.map(c => [
        `${c.branch}时`, c.hours, byId(c.id).name, byId(hePartner(c).id).name, byId(opposite(c).id).name
      ]))}<div class="study-two-tables"><div>${table('地支六合的六组配对', ['地支', '经脉'], HE_PAIRS.map(([a,b]) => pairRow(CLOCK[a],CLOCK[b])))}</div><div>${table('子午相对的六组配对', ['地支', '经脉'], CLOCK.slice(0,6).map(c => pairRow(c,opposite(c))))}</div></div>`;
    },
    exampleTitle: '肺经对应寅时，两种对经分别是谁？',
    example: [
      '肺经对应寅时，时间为03:00–05:00。',
      '六合中寅与亥相合；亥时配三焦经，因此肺经的六合经为三焦经。',
      '子午相对中寅与申相对；申时配膀胱经，因此肺经的子午相对经为膀胱经。'
    ],
    pitfalls: [
      ['六合 ≠ 子午相对', '肺经六合配三焦，子午相对配膀胱；两套题不能用同一答案。'],
      ['时辰配对 ≠ 表里经', '肺与大肠为表里配对，这是另一种经脉关系，不替代此处两种配对。'],
      ['子时跨午夜', '子时从23:00至次日01:00；“六个时辰”是12小时，不是6小时。']
    ],
    recall: [
      ['子时与丑时分别对应哪条经脉？', '子时胆经（23:00–01:00）；丑时肝经（01:00–03:00）。'],
      ['大肠经的六合经与子午相对经分别是谁？', '大肠属卯时：卯戌合配心包经，卯酉相对配肾经。'],
      ['午未六合对应哪两条经脉？', '午时心经，未时小肠经。']
    ],
    source: 'clock'
  },
  gates: {
    heading: '先记原穴，再记主次。',
    introduction: '课程中的24关以原穴配对为基础。12组无序配对，在区分主穴与次穴后，展开为24个有序组合。',
    mnemonic: '原穴相配，手足相反，阴阳相反，回路不同；主次一换，再成一关。',
    steps: [
      ['找原穴', '先识别所给经脉的原穴，尤其注意阳经原穴与五输穴的区别。'],
      ['看天地人', '地部：肺、大肠、胃、脾；天部：心、小肠、膀胱、肾；人部：心包、三焦、胆、肝。'],
      ['筛两种搭配', '同时满足手足相反、阴阳相反、回路不同，每个主穴有两个可配次穴。'],
      ['保留方向', 'A为主配B为次，与B为主配A为次，按课程的计数分别记为两个组合。']
    ],
    content() {
      return `${table('十二个主穴及其两种次穴', ['主经／原穴', '回路', '可配次穴一', '可配次穴二'], MERIDIANS.map(m => {
        const partners = GATE_PAIRS.filter(pair => pair.includes(m.id)).map(pair => byId(pair.find(id => id !== m.id)));
        return [`${m.name}<br>${pointText(m.yuan)}`, `${m.circuit}部`, ...partners.map(p => `${p.name} · ${p.circuit}部<br>${pointText(p.yuan)}`)];
      }))}<p class="study-equation"><b>12</b> 个主穴 × <b>2</b> 种次穴选择 ＝ <b>24</b> 个有序组合</p>`;
    },
    exampleTitle: '合谷 LI4为主穴，怎样找两个搭配？',
    example: [
      '合谷是大肠经原穴，属于手阳经、地部回路。',
      '需要足阴经且回路不同：天部肾经的太溪 KI3，人部肝经的太冲 LR3。',
      '因此有“合谷 → 太溪”和“合谷 → 太冲”两种主次组合。',
      '将主次反转，“太溪 → 合谷”和“太冲 → 合谷”也各自单列；前者中的主穴已经改变。'
    ],
    pitfalls: [
      ['24关使用原穴', '例如胃经取冲阳 ST42、胆经取丘墟 GB40，不用五输本穴足三里、足临泣替代。'],
      ['同主穴的答案不只一个', '练习题用次穴所属回路作限定；例如肾经太溪为主，配地部选合谷，配人部选阳池。'],
      ['主次顺序与时段顺序分开', '24个组合的主次方向要记；课程图中的四关／印堂／百会时段顺序可另到图谱查看，边界不自动判题。']
    ],
    recall: [
      ['太溪 KI3为主穴，两个可配次穴是什么？', '大肠经合谷 LI4（地部）、三焦经阳池 TE4（人部）。'],
      ['太渊 LU9为主穴，可配哪两穴？', '膀胱经京骨 BL64（天部）、胆经丘墟 GB40（人部）。'],
      ['为什么12组配对能记作24关？', '每组有A主B次、B主A次两个方向；12组乘2为24个有序组合。']
    ],
    source: 'gates'
  },
  stems: {
    heading: '纳干、互合、化合，分三层记。',
    introduction: '先记天干与经脉，再记五组相合及合化五行。互合取对方经的本穴；化合再区分单变与双变。',
    mnemonic: '甲己土，乙庚金，丙辛水，丁壬木，戊癸火。',
    steps: [
      ['背纳干歌', '甲胆乙肝、丙小肠丁心、戊胃己脾、庚大肠辛肺、壬膀胱癸肾；三焦寄壬，心包寄癸。'],
      ['认本穴', '本穴是五行属性与该经相同的五输穴，例如肝木本穴大敦、肺金本穴经渠。'],
      ['分互合与化合', '互合：相合两经互取对方本穴。单变：取所需母行或子行经的本穴。双变：用两干所配经的本穴组合，按合化五行记。']
    ],
    content() {
      return `<div class="study-verse"><h3>脏腑纳天干歌</h3><p>甲胆乙肝丙小肠，丁心戊胃己脾乡。<br>庚是大肠辛属肺，壬系膀胱癸肾藏。<br>三焦亦向壬中寄，包络同归入癸乡。</p></div>
        ${table('五组相合与基础本穴', ['相合', '合化', '配属经脉', '两个基础本穴'], STEM_PAIRS.map(s => [
          s.stems, s.element, s.ids.map(id => byId(id).name).join(' ＋ '), pointPair(s.ids.map(id => nativePoint(byId(id))))
        ]))}
        ${table('十二经本穴速查', ['经脉', '五行', '纳干', '本穴'], MERIDIANS.map(m => [m.name,m.element,m.stem,pointText(nativePoint(m))]))}
        <div class="study-formula-rules"><div><span>单变</span><strong>需哪一行 → 取该行本穴</strong></div><div><span>双变</span><strong>需哪一行 → 找合化配对</strong></div></div>`;
    },
    exampleTitle: '以肺金实证的理论练习为例：单变与双变',
    example: [
      '按实则泻子的基础规则，金生水，需以水行为子行。',
      '单变记法：水行经脉的本穴为肾经阴谷 KI10或膀胱经足通谷 BL66。',
      '双变记法：丙辛合化水；丙配小肠、辛配肺，故记小肠本穴阳谷 SI5与肺本穴经渠 LU8。',
      '互合另记：小肠与肺为丙辛相合两经，可互取对方本穴。这与上述“双变两穴组合”的题意不同。'
    ],
    pitfalls: [
      ['天干本行 ≠ 合化结果', '甲乙本属木，但甲己合化土；丙丁本属火，但丙辛合化水。'],
      ['癸肾与心包版本有差异', '原文纳干歌、化合图采用癸肾（阴谷）；双变文字另举心包劳宫。本 App 基础题明确按癸肾配属，保留另一说法供核对。'],
      ['井穴替代是原文另列规则', '原文提出泻大敦用行间、泻商阳用二间，补大敦用曲泉、补商阳用曲池；本穴识别仍记大敦、商阳。']
    ],
    recall: [
      ['乙庚相合，合化什么？对应哪两条经？', '乙庚合化金；乙为肝经，庚为大肠经。'],
      ['甲己互合取穴时，两经的本穴分别是谁？', '胆经足临泣 GB41，脾经太白 SP3。互合时取对方经本穴。'],
      ['按十天干基础配属，戊癸合化火的两个本穴是什么？', '胃经足三里 ST36与肾经阴谷 KI10；文章心包版本另列，不混入此题。']
    ],
    source: 'stems'
  }
};

const SECTION_LINKS = [['rules','核心规则'],['overview','速查总表'],['example','推导示例'],['pitfalls','易混要点'],['recall','合页回忆']];

export function learningPage(topic = 'shu') {
  const module = MODULES.find(m => m.id === topic) || MODULES[0];
  const summary = SUMMARIES[module.id], index = MODULES.indexOf(module);
  const source = SOURCES[summary.source];
  return `${title(`LEARN / 第${module.number}章`, `${module.title}学习总结`, '先理清规则，再看总表，最后离开答案试着回忆。')}
    <nav class="topic-tabs" aria-label="学习总结专题">${MODULES.map(m => `<a href="#learn/${m.id}" class="${m.id === module.id ? 'active' : ''}" ${m.id === module.id ? 'aria-current="page"' : ''}>${m.title}</a>`).join('')}</nav>
    <div class="study-layout">
      <aside class="study-sidebar">
        <span class="paper-label">本页学习路线</span>
        <nav aria-label="本页学习路线">${SECTION_LINKS.map(([id,label],i) => `<button type="button" data-study-jump="study-${id}"><small>0${i+1}</small>${label}<span aria-hidden="true">↘</span></button>`).join('')}</nav>
        <a class="study-sidebar-practice" href="#practice/${module.id}">练习${module.title} →</a>
      </aside>
      <article class="study-article">
        <div class="study-intro"><span class="element-seal phase-${phaseKey(module.element)}">${module.element}</span><div><h2>${summary.heading}</h2><p>${summary.introduction}</p></div></div>
        <section class="study-section" id="study-rules" tabindex="-1" aria-labelledby="study-rules-heading">
          <p class="eyebrow">01 / 核心规则</p><h2 id="study-rules-heading">这一章，先记住这句话。</h2>
          <div class="study-mnemonic"><span>记忆提要</span><p>${escapeHTML(summary.mnemonic).replaceAll('\n','<br>')}</p></div>
          <ol class="study-steps">${summary.steps.map(([heading,body],i) => `<li><span aria-hidden="true">${i+1}</span><div><h3>${heading}</h3><p>${body}</p></div></li>`).join('')}</ol>
        </section>
        <section class="study-section" id="study-overview" tabindex="-1" aria-labelledby="study-overview-heading">
          <p class="eyebrow">02 / 速查总表</p><h2 id="study-overview-heading">把零散知识，放回一张表。</h2>${summary.content()}
        </section>
        <section class="study-section" id="study-example" tabindex="-1" aria-labelledby="study-example-heading">
          <p class="eyebrow">03 / 推导示例</p><h2 id="study-example-heading">${summary.exampleTitle}</h2>
          <ol class="study-example">${summary.example.map(text => `<li>${text}</li>`).join('')}</ol>
        </section>
        <section class="study-section" id="study-pitfalls" tabindex="-1" aria-labelledby="study-pitfalls-heading">
          <p class="eyebrow">04 / 易混要点</p><h2 id="study-pitfalls-heading">这几处，值得多看一眼。</h2>
          <dl class="study-pitfalls">${summary.pitfalls.map(([term,body]) => `<div><dt>${term}</dt><dd>${body}</dd></div>`).join('')}</dl>
        </section>
        <section class="study-section" id="study-recall" tabindex="-1" aria-labelledby="study-recall-heading">
          <p class="eyebrow">05 / 合页回忆</p><h2 id="study-recall-heading">先说答案，再展开核对。</h2>
          <div class="study-recall">${summary.recall.map(([question,answer],i) => `<details><summary><span>0${i+1}</span>${question}</summary><p>${answer}</p></details>`).join('')}</div>
        </section>
        <div class="study-source"><b>本页依据</b><p>${source.url ? `<a href="${source.url}" target="_blank" rel="noreferrer">${source.title} ↗</a>` : source.title} · ${source.locator}</p><a href="#sources">查看资料与校核 →</a></div>
        <div class="study-actions"><a class="button secondary" href="#reference/${module.id}">打开对应图谱</a><a class="button primary" href="#practice/${module.id}">练习本专题 →</a></div>
        <nav class="study-chapter-nav" aria-label="前后章节">${index > 0 ? `<a href="#learn/${MODULES[index-1].id}"><small>上一章</small>← ${MODULES[index-1].title}</a>` : '<a href="#home"><small>返回</small>← 研习首页</a>'}${index < MODULES.length-1 ? `<a href="#learn/${MODULES[index+1].id}"><small>下一章</small>${MODULES[index+1].title} →</a>` : '<a href="#practice"><small>下一步</small>综合练习 →</a>'}</nav>
      </article>
    </div>`;
}
