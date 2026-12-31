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

function homeContent(t,topics,news,link){
  const artwork=['altermagnetism','superconductivity','topological-states','non-hermitian'];
  const highlights=[
    [4,'altermagnet-spins.jpg',1633,963,t('交错磁体的自旋排列及动量空间中的自旋劈裂','Spin order in real space and spin splitting in momentum space'),
      t('用库仑拖曳探测交错磁性','Probing altermagnetism with Coulomb drag'),
      t('我们提出，改变电流与晶轴之间的夹角，测量相邻导电层中的横向拖曳电流，就能探测交错磁体的自旋劈裂。','We propose measuring the current induced in a neighboring layer. Its transverse component varies with the angle of the driving current relative to the crystal axes, revealing the spin splitting in an altermagnet.')],
    [7,'fig0.png',1218,874,t('不同晶向下，配对振幅随距超导界面的距离振荡','Pairing oscillations with distance from the superconducting interface for different crystal orientations'),
      t('交错磁体中的有限动量库珀配对','Finite-momentum Cooper pairing in altermagnets'),
      t('我们发现，即使交错磁体的净磁化为零，邻近超导体诱导的库珀对也能获得有限动量。动量大小取决于库珀对的传播方向。','Our calculations show that Cooper pairs induced in an altermagnet by a nearby superconductor can carry finite momentum even at zero net magnetization. The momentum depends on the direction of travel.')],
    [8,'fig2.png',1390,1166,t('相邻原子链之间存在相位差的电荷密度波模型','Model of a charge density wave with a phase shift between neighboring chains'),
      t('电荷密度波的边界态','Boundary modes of a charge density wave'),
      t('通过扫描隧道显微镜，我们在 Ta₂Se₈I 的单层台阶边缘观测到能隙内的边界态。它沿边缘的调制周期与电荷密度波一致。','Using scanning tunneling microscopy, we observed an in-gap state at a single-layer step on Ta₂Se₈I. Its modulation along the edge follows the period of the charge density wave.')]
  ];
  const more=(url,label)=>`<a class="home-more" href="${url}" aria-label="${label}">${t('更多','More')} <span aria-hidden="true">→</span></a>`;
  return `<div class="wrap home-content">
    <section class="home-panel home-about">
      <div class="home-heading"><h1>${t('课题组简介','Our Research Group')}</h1>
        ${more('#research',t('了解研究方向','Explore our research'))}</div>
      <div class="home-intro">
        <p>${t('中国科学技术大学张松波课题组从事凝聚态理论与计算物理研究。我们通过理论建模和数值计算，研究量子材料中磁性、超导与拓扑的相互作用。','We are the Song-Bo Zhang group at the University of Science and Technology of China. We use theoretical models and numerical simulations to study how magnetism, superconductivity and topology interact in quantum materials.')}</p>
        <p class="invite"><a href="#join">${t('欢迎本科生、博士生和博士后加入我们','Undergraduate, PhD and postdoctoral opportunities')} <span aria-hidden="true">→</span></a></p>
        <h2>${t('研究方向','Research Interests')}</h2>
        <div class="interests">${topics.map(([name],i)=>`<a href="#research" data-topic="${i}"><img src="research-${artwork[i]}.jpg" width="768" height="512" alt="" decoding="async"><span>${name}</span></a>`).join('')}</div>
      </div>
    </section>
    <div class="home-columns">
      <section class="home-panel home-highlights">
        <div class="home-heading"><h2>${t('研究亮点','Highlights')}</h2>
          ${more('publications.html'+t('?zh',''),t('查看全部论文','View all publications'))}</div>
        ${highlights.map(([i,image,width,height,alt,title,summary])=>`<article class="highlight">
          <img src="${image}" width="${width}" height="${height}" loading="lazy" alt="${alt}">
          <div><h3><a href="${link(i)}">${title}</a></h3>
            <p>${summary}</p>
            <a class="highlight-source" href="${link(i)}">${papers[i][1]} (${papers[i][0]}) <span aria-hidden="true">↗</span></a>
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
const bandCaption=t('交错磁体：实空间中反向排列的自旋，动量空间中沿不同方向反号的自旋劈裂','Altermagnet with opposite spins in real space and spin splitting that reverses sign between momentum directions');
const spinFigure='altermagnet-spins.jpg';
const topics=[
[t('交错磁体','Altermagnetism'),t('没有净磁矩的材料能产生自旋极化电流吗？','Can a material with zero net magnetization carry a spin-polarized current?'),t('我们从晶体对称性和自旋排列出发，研究交错磁体中的电子输运。通过计算相邻两层之间的库仑拖曳，我们探索如何从电流的方向识别交错磁序。','We study how crystal symmetry and spin order affect transport. Coulomb drag between adjacent layers offers a way to detect altermagnetic order through the direction of a current.'),4,null],
[t('非常规超导','Unconventional superconductivity'),t('在磁性材料中，配对电子为何会获得非零总动量？','Why can paired electrons acquire a finite total momentum in a magnet?'),t('当超导体与交错磁体相接时，库珀对进入磁性层，配对关联随距离振荡。我们研究这一现象如何改变约瑟夫森结中的超电流。','At the interface with a superconductor, Cooper pairs enter an altermagnet and pairing correlations oscillate with distance. We investigate how this changes the supercurrent in a Josephson junction.'),7,0],
[t('拓扑量子物态','Topological states'),t('为什么电荷密度波的边界会出现新的电子态？','Why do new electronic states appear at the boundary of a charge density wave?'),t('我们建立准一维链的耦合模型，研究电荷密度波的相对位移如何改变边界能谱，并将理论预测与材料实验中的观测联系起来。','We model coupled chains to understand how shifts between charge density waves shape the boundary spectrum and compare our predictions with experiments.'),8,2],
[t('非厄米物理','Non-Hermitian physics'),t('磁场能让电子态更集中在样品角落吗？','Can magnetic fields concentrate states at the corners of a sample?'),t('我们研究开放系统中大量本征态聚集到边界的现象，分析磁场对二阶非厄米趋肤效应的影响。','We investigate how a magnetic field enhances the accumulation of eigenstates at corners through the second-order non-Hermitian skin effect.'),9,1]];
const news=[[0,'交错磁体中的自旋极化约瑟夫森超电流','Spin-polarized Josephson currents in altermagnets'],[1,'无序交错磁体中的边缘金属与相变','Marginal metals and phase transitions in disordered altermagnets'],[2,'非共线反铁磁体中的自旋三重态超导','Spin-triplet superconductivity in noncollinear antiferromagnets'],[3,'自旋与轨道共同作用下的交错磁性','Spin-orbital altermagnetism'],[4,'用库仑拖曳探测交错磁性 · 编辑推荐','Detecting altermagnetism via Coulomb drag · Editors’ Suggestion'],[5,'从自旋团簇构造交错磁体模型 · 编辑推荐','Designing altermagnets from spin clusters · Editors’ Suggestion']];
const link=i=>papers[i][4].startsWith('http')?papers[i][4]:'https://doi.org/'+papers[i][4],event=([i,a,b])=>'<a class="entry" href="'+link(i)+'"><small>'+papers[i][0]+'　·　'+papers[i][1]+'</small><h3>'+t(a,b)+'</h3></a>';
const intro=t('张松波，合肥国家实验室研究员、中国科学技术大学未来技术学院博士生导师。本科毕业于中山大学，博士毕业于香港大学，曾在德国维尔茨堡大学和瑞士苏黎世大学从事博士后研究。','Song-Bo Zhang is a researcher at Hefei National Laboratory and a doctoral supervisor at USTC. He studied at Sun Yat-sen University and the University of Hong Kong, followed by postdoctoral research in Würzburg and Zürich.');
let html='';
if(page===0)html=`
<section class="mast"><div class="wrap hero">
  <figure>
    <a id="illustration" href="#research"></a>
    <figcaption><a id="caption" href="#research" aria-live="polite"></a>
    <div class="dots">${topics.slice(0,3).map(([name],i)=>'<button aria-label="'+(i?name:t('磁性与库珀配对','Magnetism and Cooper pairing'))+'" data-slide="'+i+'"></button>').join('')}</div></figcaption>
  </figure>
</div></section>
${homeContent(t,topics,news,link)}`;
else if(page===2)html=peoplePage(t,labels[page],intro);
else if(page===3)html=publicationPage(t,labels[page]);
else{
let body='';
if(page===1)body=topics.map(([name,q,d,i,f],j)=>{
  const figure=f===null
    ? `<a href="${spinFigure}" style="min-width:0"><img src="${spinFigure}" width="1633" height="963" style="width:100%;height:auto" alt="${bandCaption}"></a>`
    : `<a href="fig${f}.png"><img src="fig${f}.png" alt="${name}"></a>`;
  return `<article id="topic${j}" class="feature">${figure}<div><span class="label">${name}</span><h3>${q}</h3><p>${d}</p><a class="more" href="${link(i)}">${papers[i][1]} (${papers[i][0]})</a></div></article>`;
}).join('');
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
  function change(i){
    slide=i;
    const captions=[
      t('Kagome 晶格上的蓝金三叶结、交替排列的磁铁与等自旋库珀对','Blue and gold trefoil with alternating magnets and an equal-spin Cooper pair over a kagome lattice'),
      t('交错磁体中的有限动量配对','Finite-momentum pairing in an altermagnet'),
      t('错位电荷密度波中的边缘态','Edge modes in shifted charge density waves')
    ];
    const image=$('#illustration'),caption=$('#caption');
    caption.hidden=i===0;
    caption.textContent=i?captions[i]:'';
    caption.parentElement.style.justifyContent=i?'space-between':'center';
    image.dataset.topic=caption.dataset.topic=i;

    image.setAttribute('aria-label',captions[i]);
    image.innerHTML=i?'<img alt="" src="fig'+topics[i][4]+'.png">':`<img src="kagome-silk.webp" alt="${captions[0]}" width="1254" height="1254" fetchpriority="high">`;
    document.querySelectorAll('.dots button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
  }
  document.querySelectorAll('.dots button').forEach((b,i)=>b.onclick=()=>change(i));
  change(slide);
}
if(page===3)bindPublications(t);
}
let target;
document.addEventListener('click',e=>{let a=e.target.closest('a');if(a){target=a.dataset.topic;$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}});
$('#lang').onclick=()=>{en=!en;if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+(en?'':'?zh')+location.hash);render()};
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'));
window.onhashchange=()=>{render();window.scrollTo(0,0);if(target!==undefined)$('#topic'+target)?.scrollIntoView();target=undefined};render()
