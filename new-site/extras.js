(function(){
var d=document,h=d.documentElement;h.classList.add('js');h.classList.add('fx');
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var hasIO='IntersectionObserver' in window;
function all(s,r){return [].slice.call((r||d).querySelectorAll(s))}
function onView(els,fn,opts){
  if(!els.length)return;
  if(!hasIO){els.forEach(fn);return}
  var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){fn(e.target);o.unobserve(e.target)}})},opts||{threshold:.12});
  els.forEach(function(el){o.observe(el)});
}

/* Mark the current page in the menu */
var here=location.pathname.replace(/index\.html$/,'').replace(/\/$/,'');
all('.header nav a:not(.nav-cta)').forEach(function(a){
  var p=(a.getAttribute('href')||'').replace(/\/$/,'');
  if(p&&p!=='/new-site'&&(here===p||here.indexOf(p+'/')===0))a.setAttribute('aria-current','page');
});

/* The rooms: cinematic gallery */
all('[data-cine]').forEach(function(r){
  var f=all('.cine-stage figure',r);if(!f.length)return;
  var dur=+(r.getAttribute('data-interval')||5600),i=0,t,paused=false,live=false;
  r.style.setProperty('--dur',dur+'ms');
  function btn(txt,label){var b=d.createElement('button');b.type='button';b.setAttribute('aria-label',label);b.textContent=txt;return b}
  var ticks=d.createElement('div');ticks.className='cine-ticks';
  var bar=d.createElement('div');bar.className='cine-bar';
  var cnt=d.createElement('p');cnt.className='cine-count';
  var cap=d.createElement('p');cap.className='cine-caption';cap.setAttribute('aria-live','polite');
  var nav=d.createElement('div');nav.className='slide-nav';
  var pv=btn('←','Previous photo'),nx=btn('→','Next photo');nav.appendChild(pv);nav.appendChild(nx);
  f.forEach(function(_,n){var b=d.createElement('button');b.type='button';b.setAttribute('aria-label','Photo '+(n+1)+' of '+f.length);b.appendChild(d.createElement('i'));b.addEventListener('click',function(){go(n);play()});ticks.appendChild(b)});
  bar.appendChild(cnt);bar.appendChild(cap);bar.appendChild(nav);
  var stage=r.querySelector('.cine-stage');stage.insertAdjacentElement('afterend',bar);stage.insertAdjacentElement('afterend',ticks);
  var tb=ticks.children;
  function pad(n){return (n<10?'0':'')+n}
  function go(n){
    f[i].classList.remove('on');i=(n+f.length)%f.length;f[i].classList.add('on');
    for(var k=0;k<tb.length;k++){tb[k].className=k<i?'done':(k===i?'on':'')}
    cnt.textContent=pad(i+1)+' / '+pad(f.length);
    var c=f[i].querySelector('figcaption');cap.innerHTML=c?c.innerHTML:'';
  }
  function stop(){clearTimeout(t)}
  function play(){stop();if(rm||paused||!live)return;t=setTimeout(function(){go(i+1);play()},dur)}
  r.addEventListener('mouseenter',function(){paused=true;r.classList.add('paused');stop()});
  r.addEventListener('mouseleave',function(){paused=false;r.classList.remove('paused');play()});
  pv.addEventListener('click',function(){go(i-1);play()});
  nx.addEventListener('click',function(){go(i+1);play()});
  var x0=null;
  stage.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
  stage.addEventListener('touchend',function(e){if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40){go(i+(dx<0?1:-1));play()}x0=null});
  go(0);
  onView([r],function(){live=true;if(!rm)r.classList.add('live');play()},{threshold:.3});
});

/* Images open as they come into view.
   A fully clipped element never registers with IntersectionObserver, so this
   checks each image's position directly on scroll, resize and load. */
var wipes=all('.wipe');
if(rm){wipes.forEach(function(w){w.classList.add('in')})}
else if(wipes.length){
  var wq=wipes.slice(),wt=false;
  var wcheck=function(){
    wt=false;var vh=window.innerHeight||h.clientHeight;
    wq=wq.filter(function(w){var b=w.getBoundingClientRect();if(b.top<vh*.92){w.classList.add('in');return false}return true});
    if(!wq.length){removeEventListener('scroll',wsched);removeEventListener('resize',wsched)}
  };
  var wsched=function(){if(!wt){wt=true;requestAnimationFrame(wcheck)}};
  addEventListener('scroll',wsched,{passive:true});addEventListener('resize',wsched);addEventListener('load',wsched);
  wcheck();
}

/* The moving film strip: load every frame up front so none arrive blank */
all('.film img').forEach(function(img){img.loading='eager'});

/* Image life: every framed photograph gets the rollover treatment */
all('main figure.wipe, .closing-band .band-photo').forEach(function(f){f.classList.add('lift')});
var fine=window.matchMedia&&matchMedia('(hover: hover) and (pointer: fine)').matches;
var lifts=all('.mtile, .lift');
if(!rm&&fine){
  lifts.forEach(function(el){
    el.addEventListener('pointermove',function(e){var b=el.getBoundingClientRect();el.style.setProperty('--mx',(((e.clientX-b.left)/b.width-.5)*2).toFixed(3));el.style.setProperty('--my',(((e.clientY-b.top)/b.height-.5)*2).toFixed(3))});
    el.addEventListener('pointerleave',function(){el.style.setProperty('--mx',0);el.style.setProperty('--my',0)});
  });
}
/* depth on scroll: each photograph shifts a few pixels against the page */
var deep=lifts.filter(function(el){return !el.classList.contains('band-photo')});
if(!rm&&deep.length){
  var dt=false;
  var depth=function(){dt=false;var vh=innerHeight;deep.forEach(function(el){var b=el.getBoundingClientRect();if(b.bottom<-50||b.top>vh+50)return;var p=(b.top+b.height/2-vh/2)/vh,amp=Math.min(16,b.height*.022);el.style.setProperty('--py',(-p*amp).toFixed(1))})};
  addEventListener('scroll',function(){if(!dt){dt=true;requestAnimationFrame(depth)}},{passive:true});addEventListener('resize',depth);depth();
}
/* tiles breathe only while on screen */
if(hasIO){
  var vo=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('vis',e.isIntersecting)})},{rootMargin:'60px'});
  all('.mtile').forEach(function(t){vo.observe(t)});
}

/* Sweeping background film: load near the screen, play while visible */
var save=navigator.connection&&navigator.connection.saveData;
var vids=all('video[data-src]');
if(!rm&&!save&&hasIO&&vids.length){
  var vio=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;
    if(e.isIntersecting){if(!v.getAttribute('src')){v.src=v.getAttribute('data-src')}var p=v.play();if(p&&p.catch)p.catch(function(){})}
    else if(v.getAttribute('src')){v.pause()}
  })},{rootMargin:'300px 0px'});
  vids.forEach(function(v){v.muted=true;vio.observe(v)});
}

/* Sections ease in */
if(!rm&&hasIO){
  var secs=all('main section:not(.home-hero):not(.editorial-hero):not(.room-hero):not(.landing-hero):not(.vhero):not(.about-hero), .closing-band, .proof-strip');
  secs.forEach(function(s){s.classList.add('reveal')});
  onView(secs,function(s){s.classList.add('in')},{threshold:.08});
}

/* Numbers count up when they arrive */
var nums=all('[data-count]');
if(!rm&&hasIO&&nums.length){
  nums.forEach(function(el){el.setAttribute('aria-label',el.textContent);el.dataset.final=el.textContent;el.textContent='0'+(el.dataset.suffix||'')});
  onView(nums,function(el){
    var to=+el.dataset.count,suf=el.dataset.suffix||'',t0=null,D=1600;
    function step(ts){if(!t0)t0=ts;var p=Math.min((ts-t0)/D,1),e=1-Math.pow(1-p,3);el.textContent=Math.round(to*e).toLocaleString('en-US')+suf;if(p<1)requestAnimationFrame(step);else el.textContent=el.dataset.final}
    requestAnimationFrame(step);
  },{threshold:.5});
}

/* Closing photographs drift slightly with the scroll */
var px=all('.band-photo img');
if(!rm&&px.length){
  var busy=false;
  function drift(){px.forEach(function(img){var b=img.parentNode.getBoundingClientRect(),vh=innerHeight;if(b.bottom<0||b.top>vh)return;var p=(b.top+b.height/2-vh/2)/vh;img.style.transform='translateY('+(p*-36).toFixed(1)+'px) scale(1.12)'});busy=false}
  addEventListener('scroll',function(){if(!busy){busy=true;requestAnimationFrame(drift)}},{passive:true});
  drift();
}
})();
