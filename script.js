// ===== LINE追加URL（必要に応じて差し替え） =====
const LINE_URL = "https://lin.ee/your_link_here";

// LINE導線にURL適用（下部CTA用）
["lineLast","lineLastTxt"].forEach(id=>{
  const el = document.getElementById(id);
  if (el) el.href = LINE_URL;
});

// ===== ストーリー v2（カードUI） =====
(function initStoryV2(){
  const container = document.querySelector('.story-carousel-v2');
  if(!container) return;

  const slides = Array.from(container.querySelectorAll('.story-card'));
  const total  = slides.length;

  const prevBtn = document.getElementById('storyPrev');
  const nextBtn = document.getElementById('storyNext');
  const dotsUl  = document.getElementById('storyDots');

  // ドット生成
  slides.forEach((_, i)=>{
    const li=document.createElement('li');
    const b=document.createElement('button');
    b.setAttribute('role','tab');
    b.setAttribute('aria-label',`${i+1}枚目へ`);
    b.addEventListener('click',()=>go(i));
    li.appendChild(b); dotsUl.appendChild(li);
  });

  // 枠の矢印
  slides.forEach((slide, i)=>{
    slide.querySelector('.edge-arrow.prev')?.addEventListener('click', ()=> go(i-1));
    slide.querySelector('.edge-arrow.next')?.addEventListener('click', ()=> go(i+1));
  });

  const clamp = i=> Math.max(0, Math.min(total-1, i));

  // 正確に中央へ：対象スライドの中心をコンテナの中心に合わせる
  const centerTo = (i)=>{
    i = clamp(i);
    const target = slides[i];
    const left = target.offsetLeft + target.offsetWidth/2 - container.clientWidth/2;
    container.scrollTo({ left, behavior:'smooth' });
  };

  // 現在インデックス（中央に最も近いカード）
  const currentIndex = ()=>{
    const mid = container.scrollLeft + container.clientWidth/2;
    let nearI = 0, nearDist = Infinity;
    slides.forEach((s, i)=>{
      const c = s.offsetLeft + s.offsetWidth/2;
      const d = Math.abs(c - mid);
      if(d < nearDist){ nearDist = d; nearI = i; }
    });
    return nearI;
  };

  const go = (i)=> centerTo(i);

  function update(){
    const i = currentIndex();
    dotsUl.querySelectorAll('button').forEach((b,ii)=> b.setAttribute('aria-selected', ii===i ? 'true':'false'));
    if (prevBtn) prevBtn.disabled = (i===0);
    if (nextBtn) nextBtn.disabled = (i===total-1);
    slides.forEach((s,ii)=> s.querySelector('.card-count').textContent = `${ii+1} / ${total}`);
  }

  prevBtn?.addEventListener('click',()=>go(currentIndex()-1));
  nextBtn?.addEventListener('click',()=>go(currentIndex()+1));

  let ticking=false;
  container.addEventListener('scroll',()=>{
    if(!ticking){ requestAnimationFrame(()=>{ update(); ticking=false; }); ticking=true; }
  });
  window.addEventListener('resize', update);

  // 初期化
  update();
  const m = new URLSearchParams(location.search).get('story');
  if(m) centerTo(Number(m)-1);
  else centerTo(0);
})();
