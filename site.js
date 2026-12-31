const $=q=>document.querySelector(q), ids=['home','research','people','publications','news','join'],ustc='https://faculty.ustc.edu.cn/SongBo_Zhang/zh_CN/',mail='songbozhang@ustc.edu.cn',scholar='https://scholar.google.com/citations?user=h8A3tfwAAAAJ';
let en=!location.search.includes('zh'),slide=0;

function publicationPage(t,title) {
  const items=typeof scholarPapers!=='undefined' ? scholarPapers : [];
  const info=typeof scholarInfo!=='undefined' ? scholarInfo : {};
  const metrics=[];
  if(items.length)metrics.push(t(`${items.length} 项成果`,`${items.length} works`));
  if(Number.isFinite(info.citations)){
    const n=info.citations.toLocaleString('en-US');
    metrics.push(t(`总被引 ${n} 次`,`${n} citations`));
  }
  if(Number.isFinite(info.hIndex))metrics.push(t('h 指数 ','h-index ')+info.hIndex);
  const date=info.date && /^\d{4}-\d{2}-\d{2}$/.test(info.date)
    ? `${t('，截至 ',' as of ')}<time datetime="${info.date}">${info.date}</time>` : '';
  const prompt=t('搜索标题、作者、期刊或年份','Search titles, authors, journals or years');
  return `<section class="title pub-header"><div class="wrap pub-head">
    <div><h1>${title}</h1>
    <p class="pub-metrics">${metrics.join(' &nbsp;·&nbsp; ')}</p>
    <p class="pub-source">${t('成果清单和引用数据来自 ','Works and citation metrics from ')}<a href="${scholar}">Google Scholar ↗</a>${date}</p></div>
    ${items.length?`<div class="pub-search"><input id="paper-search" type="search" aria-label="${prompt}" placeholder="${prompt}" aria-controls="results" autocomplete="off"><output for="paper-search" id="pub-status"></output></div>`:''}
  </div></section>
  ${items.length?`<div class="wrap pub-library"><div id="results"></div></div>`:''}`;
}

function bindPublications(t) {
  const input=$('#paper-search');
  if(!input)return;
  const escape=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const normalize=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/[‐‑–—-]/g,' ').replace(/[.,]/g,'').replace(/\s+/g,' ').trim();
  const pi=/^(?:Song[\s‐‑–-]*Bo|S\.?[\s‐‑–-]*B\.?)\s+Zhang$|^张松波$/i;
  const label=year=>year || t('年份不详','Undated');
  // Number the full list once so filtering never changes a reference number.
  const records=scholarPapers.map(({year,title,authors,venue,url,doi,arxiv,preprintUrl,aliases,corresponding=[],coFirst=[]},i)=>{
    const role=corresponding.length>1?t('共同通讯作者','Co-corresponding author'):t('通讯作者','Corresponding author');
    const star=`<sup class="pub-corresponding" title="${role}" aria-label="${role}">*</sup>`;
    const byline=authors.split(', ');
    const shorten=byline.length>10;
    const equalLabel=t('共同第一作者','Co-first author');
    const tooltip=shorten?equalLabel+' · '+escape(coFirst.join(t('、',' · '))):equalLabel;
    const hash=`<sup class="pub-equal" title="${tooltip}" aria-label="${tooltip}">#</sup>`;
    const authorLine=byline.filter((name,j)=>!shorten||j<2||pi.test(name)).map(name=>{
      const own=pi.test(name);
      const credit=escape(own&&shorten?'Song-Bo Zhang':name)
        +(coFirst.includes(name)?hash:'')+(corresponding.includes(name)?star:'');
      return own?`<strong>${credit}</strong>`:credit;
    }).join(', ')+(shorten?', <em>et al.</em>':'');
    const names=authorLine.includes('<strong>')?'Song-Bo Zhang SB Zhang 张松波':'';
    const keywords=normalize([title,authors,venue,label(year),doi,names,arxiv,aliases].join(' '));
    const id=(doi||'').trim().replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i,'');
    const doiURL=/^10\.\d{4,9}\/\S+$/.test(id)?'https://doi.org/'+id:'';
    const article=/^https:\/\/scholar\.google\.com\/citations\?/.test(url)?url:scholar;
    const archive=/^\d{4}\.\d{4,5}$/.test(arxiv||'')?'https://arxiv.org/abs/'+arxiv:'';
    const href=doiURL||archive||article;
    const detail=[];
    if(venue&&!venue.startsWith('arXiv:')){
      const reference=`${escape(venue)} (${year})`;
      detail.push(doiURL
        ? `<a class="pub-venue" href="${escape(doiURL)}">${reference}</a>`
        : `<span class="pub-venue">${reference}</span>`);
    }
    if(archive)detail.push(`<a href="${archive}">arXiv:${arxiv} ↗</a>`);
    detail.push(`<a href="${escape(article)}">Scholar ↗</a>`);
    if(preprintUrl)detail.push(`<a href="${escape(preprintUrl)}">${t('预印本记录','Preprint record')} ↗</a>`);
    return {year,keywords,html:`<article class="paper">
      <span class="pub-number">${scholarPapers.length-i}</span>
      <div><h3><a href="${escape(href)}">${escape(title)}</a></h3>
      ${authorLine?`<p class="pub-authors">${authorLine}</p>`:''}
      ${detail.length?`<p class="pub-details">${detail.join('')}</p>`:''}</div>
    </article>`};
  });

  const results=$('#results');
  function filter(){
    const terms=normalize(input.value).split(' ').filter(Boolean);
    const groups=new Map();
    let count=0;
    for(const paper of records){
      if(!terms.every(word=>/^(19|20)\d{2}$/.test(word)?String(paper.year)===word:paper.keywords.includes(word)))continue;
      if(!groups.has(paper.year))groups.set(paper.year,[]);
      groups.get(paper.year).push(paper.html);
      count++;
    }
    $('#pub-status').textContent=terms.length?t(`共 ${count} 篇`,`${count} of ${records.length} publications`):'';
    results.innerHTML=Array.from(groups).map(([year,list],i)=>`<section class="pub-year">
      <h2 id="pub-year-${i}">${label(year)}<small>${t(`${list.length} 篇`,`${list.length} ${list.length===1?'publication':'publications'}`)}</small></h2>
      ${list.join('')}</section>`).join('') ||
      `<p>${t('没有匹配的论文，请尝试其他关键词。','No publications match this search.')}</p>`;
  }
  input.oninput=filter;
  filter();
}

function peoplePage(t,label,intro){
  const namePair=(zh,en)=>zh===en ? en :
    t(`<span lang="zh-CN">${zh}</span> <span lang="en">${en}</span>`,
      `<span lang="en">${en}</span> <span lang="zh-CN">${zh}</span>`);
  const [leaderId,leaderZh,leaderEn]=group[0];
  const sections=new Map([
    ['博士后',{heading:t('博士后','Postdoctoral Researchers'),members:[]}],
    ['博士生',{heading:t('博士生','PhD Students'),members:[]}],
    ['本科生',{heading:t('本科生','Undergraduates'),members:[]}]
  ]);
  for(const [id,zhName,enName,zhRole,enRole,zhStudy,enStudy,hasPhoto] of group.slice(1)){
    const role=zhRole.replace(/^\d{4}\s*级\s*/,'');
    if(!sections.has(role))sections.set(role,{heading:t(role,enRole),members:[]});
    const portrait=hasPhoto
      ? `<img loading="lazy" alt="" src="${id}.jpg">`
      : `<span class="initial" aria-hidden="true">${enName.split(' ').map(w=>w[0]).join('')}</span>`;
    const study=t(zhStudy,enStudy);
    sections.get(role).members.push(`<a class="person-card" href="${ustc}tdcy/886057/content/${id}.htm">
      ${portrait}<div><h3>${namePair(zhName,enName)}</h3>
      <p>${t(zhRole,enRole)}</p>${study?`<p class="education">${study.replaceAll('&','&amp;')}</p>`:''}</div>
    </a>`);
  }
  const membersByRole=Array.from(sections.values()).filter(s=>s.members.length).map(({heading,members})=>
    `<section class="member-section"><h2>${heading}</h2><div class="people">${members.join('')}</div></section>`
  ).join('');
  return `<div class="directory"><div class="wrap">
    <h1 class="visually-hidden">${label}</h1>
    <section class="leader-section"><h2>${t('课题组负责人','Group Leader')}</h2>
      <div class="person-card leader-card">
        <img src="${leaderId}.jpg" alt="${t(leaderZh,leaderEn)}">
        <div><h3><a href="${ustc}index.htm">${namePair(leaderZh,leaderEn)}</a></h3>
          <p>${intro}</p>
          <a class="leader-mail" href="mailto:${mail}">${mail}</a>
          <div class="leader-links"><a href="${ustc}index.htm">${t('中科大教师主页','USTC profile')}</a>
            <a href="${scholar}">Google Scholar</a></div>
        </div>
      </div>
    </section>
    ${membersByRole}
  </div></div>`;
}

function researchAreas(t){
  return [
    {
      name:t('非常规磁性与超导','Unconventional Magnetism & Superconductivity'),
      art:'opposite-spins',
      figure:'fig0.png',
      alt:t('交错磁体中配对振幅随传播距离的变化','Pairing amplitude versus distance in an altermagnet'),
      question:t('净磁化为零的磁体能承载自旋极化超电流吗？','Can a magnet with zero net magnetization support spin-polarized supercurrents?'),
      summary:t('我们研究交错磁体和非共线反铁磁体中的自旋排列如何影响超导配对。我们的计算表明，在与超导体接触的交错磁体中，库珀对可以获得有限动量，其大小取决于传播方向。我们还研究如何利用磁序调控约瑟夫森结中的自旋极化超电流。','We study how spin order in altermagnets and noncollinear antiferromagnets shapes superconducting pairing. Our calculations show that Cooper pairs induced in an altermagnet can acquire a momentum that depends on their direction of travel. We also investigate how magnetic order controls spin-polarized supercurrents in Josephson junctions.'),
      works:[
        ['10.1038/s41467-024-45951-3',t('交错磁体中的有限动量配对','Finite-momentum pairing in altermagnets'),'Nat. Commun.'],
        ['10.1016/j.newton.2025.100379',t('非共线反铁磁体中的自旋三重态配对','Spin-triplet pairing in noncollinear antiferromagnets'),'Newton'],
        ['10.1103/ds5z-fxy5',t('自旋极化约瑟夫森超电流','Spin-polarized Josephson supercurrents'),'Phys. Rev. Lett.']
      ]
    },
    {
      name:t('拓扑与量子输运','Topology & Quantum Transport'),
      art:'topological-states',
      figure:'research-topological-states.jpg',
      alt:t('电流沿拓扑材料边界传播的概念图','Illustration of transport along the boundary of a topological material'),
      question:t('材料内部绝缘时，电流为何能沿边缘流动？','Why can current flow along the edges of a material when its interior is insulating?'),
      summary:t('二维拓扑绝缘体的内部有能隙，边缘却存在跨越能隙的电子态，为电流提供了通道。在三维高阶拓扑绝缘体中，电子还可以沿两个晶面的交线传播。我们提出用这些铰链态构造干涉仪，通过磁场下的电导振荡探测电子的传播路径。我们也研究外尔半金属的磁输运，以及拓扑材料与超导体接触时出现的约瑟夫森效应。','In a two-dimensional topological insulator, electronic states that span the bulk energy gap can carry current along the edges. In three dimensions, electrons can also travel along the hinges of a higher-order topological insulator. We proposed an interferometer that probes these paths through conductance oscillations in a magnetic field. We also study magnetotransport in Weyl semimetals and Josephson currents in superconducting junctions.'),
      works:[
        ['10.1088/1367-2630/18/5/053039',t('外尔半金属的线性磁电导','Linear magnetoconductivity in Weyl semimetals'),'New J. Phys.'],
        ['10.1103/PhysRevLett.127.026803',t('拓扑铰链态的法布里–珀罗干涉','Fabry–Pérot interference of hinge states'),'Phys. Rev. Lett.'],
        ['10.1103/PhysRevLett.121.226604',t('外尔半金属中的手性约瑟夫森电流','Chirality Josephson current in Weyl semimetals'),'Phys. Rev. Lett.']
      ]
    },
    {
      name:t('关联电子体系','Correlated Electron Systems'),
      art:'correlated-electrons',
      figure:'research-correlated-electrons.jpg',
      alt:t('原子链上的电荷密度周期性调制示意图','Illustration of periodic charge density modulations along chains'),
      question:t('电子与空穴能否产生拓扑激子序？','Can electrons and holes give rise to topological excitonic order?'),
      summary:t('我们研究电子与空穴形成的激子如何凝聚，以及激子序与能带拓扑之间的联系。我们还关注 Kagome 金属中的电子向列序，以及电荷密度波如何在材料的台阶边缘产生新的电子态。','We study how electrons and holes form excitons, how these excitons condense and how the resulting order relates to band topology. We also investigate electronic nematicity in kagome metals and boundary states at the step edges of materials with charge density waves.'),
      works:[
        ['10.1038/s41567-024-02469-1',t('电荷密度波的边界态','Boundary modes of a charge density wave'),'Nat. Phys.'],
        ['10.1038/s41563-024-01914-z',t('Kagome 晶格中的向列不稳定性','Nematic instability on a kagome lattice'),'Nat. Mater.'],
        ['10.1038/s41567-025-02917-6',t('拓扑激子绝缘体','Topological excitonic insulators'),'Nat. Phys.']
      ]
    },
    {
      name:t('非厄米量子物理','Non-Hermitian Quantum Physics'),
      art:'non-hermitian',
      figure:'fig1.png',
      alt:t('磁场作用下的二阶非厄米趋肤效应','Second-order non-Hermitian skin effect in a magnetic field'),
      question:t('耗散与相互作用如何催生新的量子物态？','How can dissipation and interactions give rise to new quantum phases?'),
      summary:t('我们研究开放量子系统中耗散、相互作用和拓扑如何共同影响量子态的空间分布。在非厄米系统中，大量本征态可以集中在样品边界。我们研究磁场如何增强角落处的态积聚，以及强关联如何改变这一现象。在非厄米莫特趋肤效应中，自旋可以向边界积聚，而电荷分布仍然均匀。','We study how dissipation, interactions and topology shape the spatial distribution of quantum states in open systems. In non-Hermitian systems, many eigenstates can concentrate at a boundary. We investigate how magnetic fields enhance localization at corners and how interactions change the skin effect. In the non-Hermitian Mott skin effect, spin can accumulate near a boundary while charge stays uniformly distributed.'),
      works:[
        ['10.1103/PhysRevB.106.L121102',t('相互作用下的 Hatano–Nelson 模型','The interacting Hatano–Nelson model'),'Phys. Rev. B'],
        ['10.1103/PhysRevLett.131.116601',t('磁场增强的二阶趋肤效应','Magnetic enhancement of the second-order skin effect'),'Phys. Rev. Lett.'],
        ['10.1103/PhysRevLett.133.076502',t('非厄米莫特趋肤效应','Non-Hermitian Mott skin effect'),'Phys. Rev. Lett.']
      ]
    }
  ];
}

function researchSection(t,topics){
  const byDoi=new Map(scholarPapers.map(p=>[p.doi,p]));
  return topics.map((area,j)=>{
    const works=area.works.map(([doi,label,journal])=>{
      const work=byDoi.get(doi);
      return `<li><a href="https://doi.org/${doi}"><span>${label}</span><small>${journal} ${work.year} ↗</small></a></li>`;
    }).join('');
    const more=j===1?`<aside class="research-aside"><h4>${t('拓扑量子计算','Topological Quantum Computing')}</h4>
      <p>${t('我们研究如何在二阶拓扑超导体中电控马约拉纳束缚态，并利用它们的编织与融合实现量子门操作。','We study electrical control of Majorana bound states in second-order topological superconductors and explore how braiding and fusion can implement quantum gates.')}</p>
      <a class="more" href="https://doi.org/10.1103/PhysRevB.102.100503">${t('马约拉纳网络','Majorana networks')} ↗</a>
      <a class="more" href="https://doi.org/10.1103/PhysRevResearch.2.043025">${t('量子门操作','Quantum gates')} ↗</a></aside>`:'';
    return `<article id="topic${j}" class="feature area">
      <a href="${area.figure}"><img width="600" height="405" alt="${area.alt}" src="${area.figure}"></a>
      <div><h2>${area.name}</h2><h3>${area.question}</h3><p>${area.summary}</p>
      <ul class="area-works">${works}</ul>
      ${more}</div>
    </article>`;
  }).join('');
}

function homeContent(t,topics,news,link){
  const paperSource=(i,url=link(i))=>[url,`${papers[i][1]} (${papers[i][0]})`,papers[i][2]];
  const highlights=[
    [0,'josephson','altermagnet-spins.jpg',1633,963,t('交错磁体的自旋排列及动量空间中的自旋劈裂','Spin order in real space and spin splitting in momentum space'),
      t('交错磁体中的自旋极化约瑟夫森超电流','Spin-polarized Josephson supercurrent in nodeless altermagnets'),
      t('我们预言，净磁化为零的无节点交错磁体也能承载自旋极化超电流。沿特定晶向，超电流完全由等自旋三重态库珀对承载，两个能谷分别贡献 ↑↑ 和 ↓↓ 配对。','We predict that a nodeless altermagnet can carry a spin-polarized supercurrent despite its zero net magnetization. For certain junction orientations, only equal-spin triplet pairs carry the current, with ↑↑ pairs from one valley and ↓↓ pairs from the other.')],
    [7,'cooper-pairing','fig0.png',1218,874,t('不同晶向下，配对振幅随距超导界面的距离振荡','Pairing oscillations with distance from the superconducting interface for different crystal orientations'),
      t('交错磁体中的有限动量库珀配对','Finite-momentum Cooper pairing in altermagnets'),
      t('我们发现，即使交错磁体的净磁化为零，邻近超导体诱导的库珀对也能获得有限动量。动量大小取决于库珀对的传播方向。','Our calculations show that Cooper pairs induced in an altermagnet by a nearby superconductor can carry finite momentum even at zero net magnetization. The momentum depends on the direction of travel.')],
    [8,'charge-density-wave','fig2.png',1390,1166,t('相邻原子链之间存在相位差的电荷密度波模型','Model of a charge density wave with a phase shift between neighboring chains'),
      t('电荷密度波的边界态','Boundary modes of a charge density wave'),
      t('通过扫描隧道显微镜，我们在 Ta₂Se₈I 的单层台阶边缘观测到能隙内的边界态。它沿边缘的调制周期与电荷密度波一致。','Using scanning tunneling microscopy, we observed an in-gap state at a single-layer step on Ta₂Se₈I. Its modulation along the edge follows the period of the charge density wave.')],
    [11,'majorana','majorana-braiding.svg',360,256,t('马约拉纳零模交换示意图。时间从下向上，两个中间的零模交换位置。','Exchange of two Majorana zero modes. Time runs upward as the middle two modes exchange positions.'),
      t('基于二阶拓扑超导体的量子计算','Quantum computation with <span>second-order</span> topological superconductors'),
      t('我们推导了马约拉纳零模的融合规则，提出了实现非阿贝尔编织和几何量子门的方案。我们还设计了全电控网络，仅用栅压就能产生和编织零模，无需精细调节参数。','We derived fusion rules for Majorana zero modes and proposed protocols for non-Abelian braiding and holonomic quantum gates. We also designed networks in which gate voltages alone can create and braid these modes without fine-tuning.'),
      [
        paperSource(11,'https://journals.aps.org/prresearch/abstract/10.1103/PhysRevResearch.2.043025'),
        ['https://journals.aps.org/prb/abstract/10.1103/PhysRevB.102.100503','Phys. Rev. B 102, 100503(R) (2020)','All-electrically tunable networks of Majorana bound states']
      ]]
  ];
  const more=(url,label)=>`<a class="home-more" href="${url}" aria-label="${label}">${t('更多','More')} <span aria-hidden="true">→</span></a>`;
  return `<div class="wrap home-content">
    <section class="home-panel home-about">
      <div class="home-heading"><h1>${t('课题组简介','Our Research Group')}</h1>
        ${more('#research',t('了解研究方向','Explore our research'))}</div>
      <div class="home-intro">
        <p>${t('我们从事凝聚态理论研究，致力于探索非常规量子物态，包括交错磁体、手性超导体和拓扑绝缘体。','We are a condensed matter theory group exploring unconventional quantum states of matter, including altermagnets, chiral superconductors and topological insulators.')}</p>
        <p>${t('我们尤其关注磁性、超导与拓扑相互交织所产生的新奇物理现象。通过解析理论与数值模拟，研究这些物态的量子输运特性、实验可观测特征及潜在应用。','We are particularly interested in how magnetism, superconductivity and topology intertwine to produce unexpected physical phenomena. Through analytical theory and numerical simulations, we investigate their quantum transport properties, experimental signatures and potential applications.')}</p>
        <p>${t('我们希望借助人工智能，加速新型量子物态的发现与理解。','We aim to harness artificial intelligence to accelerate the discovery and understanding of novel quantum matter.')}</p>
        <p class="invite"><a href="#join">${t('欢迎本科生、博士生和博士后加入我们','Undergraduate, PhD and postdoctoral opportunities')} <span aria-hidden="true">→</span></a></p>
        <h2>${t('研究方向','Research Interests')}</h2>
        <div class="interests">
          ${t('<img class="interest-strip" src="research-overview-710.png" srcset="research-overview-1420.png 2x" width="710" height="218" alt="" loading="lazy">','')}
          ${topics.map(({name,art,question},i)=>`<a href="#research" data-topic="${i}" aria-label="${name} — ${question}"><img src="research-${art}.jpg" width="768" height="512" alt="" loading="lazy" decoding="async"><span>${name}</span><small>${question}</small></a>`).join('')}
        </div>
      </div>
    </section>
    <div class="home-columns">
      <section class="home-panel home-highlights">
        <div class="home-heading"><h2>${t('研究亮点','Highlights')}</h2>
          ${more('publications.html'+t('?zh',''),t('查看全部论文','View all publications'))}</div>
        ${highlights.map(([i,anchor,image,width,height,alt,title,summary,sources=[paperSource(i)]])=>`<article class="highlight" id="${anchor}">
          <img src="${image}" width="${width}" height="${height}" loading="lazy" alt="${alt}">
          <div><h3><a href="${sources[0][0]}">${title}</a></h3>
            <p>${summary}</p>
            <div class="highlight-sources">${sources.map(([url,citation,paperTitle])=>
              `<a class="highlight-source" href="${url}" title="${paperTitle}">${citation} <span aria-hidden="true">↗</span></a>`).join('')}</div>
          </div>
        </article>`).join('')}
      </section>
      <section class="home-panel home-news">
        <div class="home-heading"><h2>${t('组内动态','News')}</h2>
          ${more('#news',t('查看全部动态','View all news'))}</div>
        <ul>${news.map(([i,zh,english])=>`<li><a href="${link(i)}">
          <small><time>${papers[i][0]}</time> · ${papers[i][1]}</small>
          <span>${t(zh,english)}</span>
        </a></li>`).join('')}</ul>
      </section>
    </div>
  </div>`;
}

function render(){
const t=(a,b)=>en?b:a,labels=t(['首页','研究方向','团队成员','论文成果','组内动态','加入我们'],['Home','Research','People','Publications','News','Join us']),page=Math.max(0,ids.indexOf(location.hash.slice(1)||(location.pathname.endsWith('/publications.html')?'publications':'home')));
document.documentElement.lang=t('zh-CN','en');document.title=labels[page]+' | Zhang Phys · '+t('张松波课题组','Song-Bo Zhang Group');
$('nav').innerHTML=ids.map((id,i)=>{
  const href=i===3?'publications.html'+(en?'':'?zh'):(location.pathname.endsWith('/publications.html')?'index.html'+(en?'':'?zh'):'')+'#'+id;
  return '<a class="'+(page===i?'active':'')+'" href="'+href+'">'+labels[i]+'</a>'
}).join('');
$('.brand').href=(location.pathname.endsWith('/publications.html')?'index.html'+(en?'':'?zh'):'')+'#home';
$('#lang').textContent=t('EN','中文');$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false');
const topics=researchAreas(t);
const slides=[
  ['kagome-silk.webp',0,t('Kagome 晶格上的蓝金三叶结、交替排列的磁铁与等自旋库珀对','Blue and gold trefoil with alternating magnets and an equal-spin Cooper pair over a kagome lattice')],
  ['fig0.png',0,t('交错磁体中的有限动量配对','Finite-momentum pairing in an altermagnet')],
  ['fig2.png',2,t('错位电荷密度波中的边缘态','Edge modes in shifted charge density waves')]
];
const news=[[0,'交错磁体中的自旋极化约瑟夫森超电流','Spin-polarized Josephson currents in altermagnets'],[1,'无序交错磁体中的边缘金属与相变','Marginal metals and phase transitions in disordered altermagnets'],[2,'非共线反铁磁体中的自旋三重态超导','Spin-triplet superconductivity in noncollinear antiferromagnets'],[3,'自旋与轨道共同作用下的交错磁性','Spin-orbital altermagnetism'],[4,'用库仑拖曳探测交错磁性 · 编辑推荐','Detecting altermagnetism via Coulomb drag · Editors’ Suggestion'],[5,'从自旋团簇构造交错磁体模型 · 编辑推荐','Designing altermagnets from spin clusters · Editors’ Suggestion']];
const link=i=>papers[i][4].startsWith('http')?papers[i][4]:'https://doi.org/'+papers[i][4],event=([i,a,b])=>'<a class="entry" href="'+link(i)+'"><small>'+papers[i][0]+'　·　'+papers[i][1]+'</small><h3>'+t(a,b)+'</h3></a>';
const intro=t('张松波，合肥国家实验室研究员、中国科学技术大学未来技术学院博士生导师。本科毕业于中山大学，博士毕业于香港大学，曾在德国维尔茨堡大学和瑞士苏黎世大学从事博士后研究。','Song-Bo Zhang is a researcher at Hefei National Laboratory and a doctoral supervisor at USTC. He studied at Sun Yat-sen University and the University of Hong Kong, followed by postdoctoral research in Würzburg and Zürich.');
let html='';
if(page===0)html=`
<section class="mast"><div class="wrap hero">
  <figure>
    <a id="illustration" href="#research"></a>
    <figcaption><a id="caption" href="#research" aria-live="polite"></a>
    <div class="dots">${slides.map(([, ,description],i)=>'<button aria-label="'+description+'" data-slide="'+i+'"></button>').join('')}</div></figcaption>
  </figure>
</div></section>
${homeContent(t,topics,news,link)}`;
else if(page===2)html=peoplePage(t,labels[page],intro);
else if(page===3)html=publicationPage(t,labels[page]);
else{
let body='';
if(page===1)body=researchSection(t,topics);
if(page===4)body=news.map(event).join('');
if(page===5)body='<div class="join">'+[
[t('本科生毕业设计','Undergraduate thesis'),t('对凝聚态或计算物理感兴趣，欢迎来信聊聊你想探索的问题。可以介绍学过的物理课程、编程经历和可参与的时间。','Tell us which physics questions interest you, the courses you have taken, your programming experience and when you can start.')],
[t('博士研究生','PhD studies'),t('通过中国科学技术大学未来技术学院物理学专业招收博士生，方向为凝聚态理论。请在来信中说明计划入学年份、研究兴趣和过往科研经历。具体名额和申请时间以当年招生通知为准。','Our PhD research in theoretical condensed matter physics is based in the School of Emerging Technology at USTC. Please include your intended start year, interests and research experience. Consult the current admissions notice for deadlines and availability.')],
[t('博士后','Postdoctoral research'),t('欢迎有凝聚态理论、超导、磁性或量子输运背景的博士来信交流。建议附上简历、代表作，以及希望独立探索或合作研究的问题。','We welcome inquiries from researchers in condensed matter theory, superconductivity, magnetism and transport. Please send a CV, selected papers and a short description of your research plans.')]].map(([a,b])=>`<article class="entry"><h3>${a}</h3><p>${b}</p><a class="more" href="mailto:${mail}?subject=${encodeURIComponent(a+' · Zhang Phys')}">${t('邮件咨询','Email us')}</a></article>`).join('')+'<a class="primary" href="'+ustc+'zsxx/886069/list/index.htm">'+t('查看中科大招生信息','USTC admissions information')+'</a></div>';
html='<section class="title"><div class="wrap"><h1>'+labels[page]+'</h1><p>'+[null,t('凝聚态理论与计算物理','Condensed matter theory and computation'),t('非常规量子物态研究组','Song-Bo Zhang Group'),null,t('研究进展与论文发表','Research and publication updates'),mail][page]+'</p></div></section><div class="wrap block">'+body+'</div>'
}
$('main').innerHTML=html;
$('footer').innerHTML='<div class="wrap row"><div><strong>ZHANG PHYS　·　'+t('张松波课题组','Song-Bo Zhang Group')+'</strong><p>'+t('合肥市金寨路 96 号 · 中国科学技术大学物质科研楼 B0915','Room B0915, Material Science Building, USTC, 96 Jinzhai Road, Hefei')+'</p></div><a href="mailto:'+mail+'">'+mail+'</a></div>';
if(!page){
  // Keep the independent, accessible topic links even when the composite is shown.
  const strip=$('.interest-strip');
  if(strip){
    const showOverview=()=>strip.parentElement.classList.add('overview-ready');
    if(strip.naturalWidth)showOverview();
    else strip.addEventListener('load',showOverview,{once:true});
  }
  function change(i){
    slide=i;
    const [src,topic,description]=slides[i];
    const image=$('#illustration'),caption=$('#caption');
    caption.hidden=i===0;
    caption.textContent=i?description:'';
    caption.parentElement.style.justifyContent=i?'space-between':'center';
    image.dataset.topic=caption.dataset.topic=topic;
    image.dataset.slide=i;
    image.setAttribute('aria-label',description);
    image.innerHTML=i?'<img alt="" src="'+src+'">':`<img src="${src}" alt="${description}" width="1254" height="1254" fetchpriority="high">`;
    document.querySelectorAll('.dots button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
  }
  document.querySelectorAll('.dots button').forEach((b,i)=>b.onclick=()=>change(i));
  change(slide);
}
if(page===3)bindPublications(t);
}
let target;
document.addEventListener('click',e=>{let a=e.target.closest('a');if(a){target=a.dataset.topic;$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}});
$('#lang').onclick=()=>{en=!en;if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+(en?'':'?zh')+location.hash);render();linkedHighlight()?.scrollIntoView()};
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'));
function linkedHighlight(){
  const item=document.getElementById?.(location.hash.slice(1));
  return item?.matches('.highlight')?item:null;
}
window.onhashchange=()=>{
  render();
  const destination=target!==undefined?$('#topic'+target):linkedHighlight();
  if(destination)destination.scrollIntoView();
  else window.scrollTo(0,0);
  target=undefined;
};
render();
linkedHighlight()?.scrollIntoView();
