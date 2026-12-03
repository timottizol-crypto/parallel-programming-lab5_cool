(() => {
  const data = [
    {threads:1,time:544.9,speed:1.00,eff:1.00},
    {threads:2,time:273.1,speed:1.98,eff:.99},
    {threads:3,time:189.1,speed:2.84,eff:.94},
    {threads:4,time:143.4,speed:3.86,eff:.96},
    {threads:5,time:220.7,speed:2.50,eff:.50},
    {threads:6,time:180.8,speed:3.08,eff:.51},
    {threads:8,time:157.5,speed:3.38,eff:.42},
    {threads:16,time:181.8,speed:2.94,eff:.18}
  ];
  const $ = (s, root=document) => root.querySelector(s);
  const topbar = $('.topbar');
  if (!topbar) return;

  // Reading progress and compact theme control.
  const progress = document.createElement('div');
  progress.className = 'reading-progress';
  progress.innerHTML = '<span></span>';
  document.body.append(progress);
  const theme = document.createElement('button');
  theme.className = 'theme-toggle';
  theme.type = 'button';
  theme.setAttribute('aria-label','Переключить цветовую тему');
  theme.innerHTML = '<span class="theme-glyph">◐</span><span class="theme-label">LIGHT MODE</span>';
  $('.top-link',topbar)?.before(theme);
  theme.addEventListener('click', () => {
    const light = document.body.classList.toggle('light-mode');
    theme.querySelector('.theme-glyph').textContent = light ? '◑' : '◐';
    theme.querySelector('.theme-label').textContent = light ? 'DARK MODE' : 'LIGHT MODE';
  });

  // Interactive benchmark explorer, driven only by the recorded measurements.
  const table = $('.table-wrap');
  const explorer = document.createElement('section');
  explorer.className = 'benchmark-explorer';
  explorer.setAttribute('aria-label','Интерактивное исследование результатов');
  explorer.innerHTML = `
    <div class="explorer-top"><div><span class="card-index">LIVE EXPLORER / 01</span><h3>Выберите число потоков</h3><p>Передвигайте маркер — метрики и сравнение обновятся мгновенно.</p></div><div class="thread-chip"><strong id="thread-value">4</strong><span>ПОТОКА</span></div></div>
    <div class="range-wrap"><input id="thread-range" type="range" min="0" max="7" step="1" value="3" aria-label="Количество потоков"><div class="range-labels"><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>8</span><span>16</span></div></div>
    <div class="explorer-metrics"><div><span>ВРЕМЯ ВЫПОЛНЕНИЯ</span><strong id="metric-time">143.4 <small>мс</small></strong></div><div><span>УСКОРЕНИЕ</span><strong id="metric-speed">3.86<small>×</small></strong></div><div><span>ЭФФЕКТИВНОСТЬ</span><strong id="metric-eff">0.96</strong></div><div><span>К 1 ПОТОКУ</span><strong id="metric-delta">−73.7<small>%</small></strong></div></div>
    <div class="explorer-bars"><div class="bars-heading"><span>СРАВНЕНИЕ ВРЕМЕНИ</span><span>МЕНЬШЕ — ЛУЧШЕ</span></div><div id="thread-bars"></div></div>
    <div class="explorer-insight" id="thread-insight" aria-live="polite"></div>`;
  table?.before(explorer);
  const range = $('#thread-range',explorer);
  const bars = $('#thread-bars',explorer);
  const insight = $('#thread-insight',explorer);
  const notes = {
    1:'Базовый последовательный запуск. Используется как точка отсчёта для ускорения.',
    2:'Почти идеальное масштабирование: эффективность составляет 0.99.',
    3:'Высокая загрузка вычислительных ресурсов — эффективность 0.94.',
    4:'Лучший результат в наборе: 143.4 мс и ускорение 3.86× на четырёх выделенных ядрах.',
    5:'Время неожиданно растёт. Дополнительный поток не гарантирует ускорения.',
    6:'Производительность частично восстанавливается, но эффективность остаётся около половины.',
    8:'Ускорение выше, чем при 6 потоках, однако эффективность снижается до 0.42.',
    16:'Сильная конкуренция за четыре выделенных ядра: эффективность падает до 0.18.'
  };
  function render(index) {
    const d=data[index], delta=(1-d.time/data[0].time)*100;
    $('#thread-value',explorer).textContent=d.threads;
    $('#metric-time',explorer).innerHTML=d.time.toFixed(1)+' <small>мс</small>';
    $('#metric-speed',explorer).innerHTML=d.speed.toFixed(2)+'<small>×</small>';
    $('#metric-eff',explorer).textContent=d.eff.toFixed(2);
    $('#metric-delta',explorer).innerHTML=(delta>=0?'−':'+')+Math.abs(delta).toFixed(1)+'<small>%</small>';
    insight.textContent=notes[d.threads];
    bars.innerHTML=data.map((item,i)=>`<button class="bar-row ${i===index?'selected':''}" type="button" data-index="${i}" aria-label="${item.threads} потоков, ${item.time} миллисекунд"><span class="bar-thread">${item.threads}<small>thr</small></span><span class="bar-track"><i style="width:${item.time/544.9*100}%"></i></span><strong>${item.time.toFixed(1)}<small> ms</small></strong></button>`).join('');
    bars.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{range.value=button.dataset.index;render(Number(button.dataset.index));}));
    document.querySelectorAll('.table-wrap tbody tr').forEach((row,i)=>row.classList.toggle('active-row',i===index));
  }
  range?.addEventListener('input',()=>render(Number(range.value)));
  if(range) render(Number(range.value));

  // Reveal sections as they enter the viewport; respect reduced motion.
  const revealTargets=[...document.querySelectorAll('.section, .hero-meta, .visual-card')];
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}
    }),{threshold:.12});
    revealTargets.forEach(el=>{el.classList.add('reveal');observer.observe(el);});
  }
  const navLinks=[...document.querySelectorAll('nav a[href^="#"]')];
  const sections=navLinks.map(a=>$(a.getAttribute('href'))).filter(Boolean);
  if('IntersectionObserver' in window) {
    const navObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting) navLinks.forEach(a=>a.classList.toggle('nav-active',a.getAttribute('href')==='#'+entry.target.id));
    }),{rootMargin:'-25% 0px -65% 0px'});
    sections.forEach(section=>navObserver.observe(section));
  }
  let ticking=false;
  window.addEventListener('scroll',()=>{
    if(ticking)return;ticking=true;
    requestAnimationFrame(()=>{
      const max=document.documentElement.scrollHeight-innerHeight;
      progress.firstElementChild.style.width=(max>0?scrollY/max*100:0)+'%';
      ticking=false;
    });
  },{passive:true});
  progress.firstElementChild.style.width='0%';

  // Gentle pointer spotlight on the hero visual.
  const visual=$('.visual-card');
  visual?.addEventListener('pointermove',event=>{
    const r=visual.getBoundingClientRect();
    visual.style.setProperty('--mx',((event.clientX-r.left)/r.width*100)+'%');
    visual.style.setProperty('--my',((event.clientY-r.top)/r.height*100)+'%');
  });
  const back=document.createElement('button');
  back.className='back-to-top';back.type='button';back.textContent='↑';back.setAttribute('aria-label','Наверх');
  document.body.append(back);
  back.addEventListener('click',()=>window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
  window.addEventListener('scroll',()=>back.classList.toggle('visible',window.scrollY>650),{passive:true});
})();