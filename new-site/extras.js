(function(){
var d=document,h=d.documentElement;h.classList.add('js');
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Slideshow */
var r=d.getElementById('show');
if(r){
  var f=r.querySelectorAll('.slide-stage figure'),dots=r.querySelectorAll('.slide-dots button'),i=0,t;
  var bar=d.createElement('div');bar.className='slide-bar';
  var cap=d.createElement('p');cap.className='slide-caption';cap.setAttribute('aria-live','polite');
  var nav=d.createElement('div');nav.className='slide-nav';
  var pv=d.createElement('button');pv.type='button';pv.setAttribute('aria-label','Previous photo');pv.textContent='←';
  var nx=d.createElement('button');nx.type='button';nx.setAttribute('aria-label','Next photo');nx.textContent='→';
  nav.appendChild(pv);nav.appendChild(nx);bar.appendChild(cap);bar.appendChild(nav);
  r.querySelector('.slide-stage').insertAdjacentElement('afterend',bar);
  function label(){var c=f[i].querySelector('figcaption');cap.textContent=c?c.textContent:''}
  function go(n){f[i].classList.remove('on');dots[i].classList.remove('on');i=(n+f.length)%f.length;f[i].classList.add('on');dots[i].classList.add('on');label()}
  function stop(){clearInterval(t)}
  function play(){if(rm)return;stop();t=setInterval(function(){go(i+1)},4500)}
  dots.forEach(function(b,n){b.addEventListener('click',function(){go(n);play()})});
  pv.addEventListener('click',function(){go(i-1);play()});
  nx.addEventListener('click',function(){go(i+1);play()});
  r.addEventListener('mouseenter',stop);r.addEventListener('mouseleave',play);
  label();play();
}

/* Ease sections in as they scroll into view */
if(!rm&&'IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08});
  d.querySelectorAll('main section:not(.home-hero):not(.editorial-hero), .image-trio, .image-strip, .closing-band').forEach(function(el){el.classList.add('reveal');io.observe(el)});
}
})();
