/* Contact forms for shayra.com: one form per purpose, opened in place.
   Every link with data-form="intro|partnership|hospitality|booking|note" opens its form; its mailto
   href stays as the fallback for anyone without scripts. A link to #form-intro (and so on) opens one directly.
   Delivery: Web3Forms (api.web3forms.com) emails each message to the address its access key was made for.
   Spam: hCaptcha, checked by Web3Forms on its server, plus a hidden honeypot box.
   If a send fails, the visitor is offered their own email app with the message ready for me@shayra.com. */
(function(){
var ACCESS_KEY='c130381f-8be7-4fa2-b320-63bf874a2809';   // the Web3Forms access key for me@shayra.com. Public by design: it can only send mail to that inbox.
var TO='me@shayra.com';
var LOCAL=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
// Web3Forms' shared hCaptcha site key for free plans; hCaptcha's own always-pass test key when previewing on this computer.
var SITEKEY=LOCAL?'10000000-ffff-ffff-ffff-000000000001':'50b2fe65-b00b-4b9e-ad62-3ba471098be2';
var IG='https://www.instagram.com/shayra.me/',LI='https://www.linkedin.com/in/shayra-antia-767b9b186/';
var IMG='/new-site/images/';
var d=document,h=d.documentElement;
var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var coarse=window.matchMedia&&matchMedia('(pointer: coarse)').matches;

var NAME={n:'name',l:'Your name',req:1,ac:'name'},EMAIL={n:'email',l:'Email',t:'email',req:1,ac:'email'};
var FORMS={
 intro:{form:'Request an introduction',subject:'Introduction request',org:'company',
  eyebrow:'For leaders',title:'Request an <em>introduction.</em>',photo:'shayra-stage.jpg',pos:'57% 40%',posm:'57% 20%',
  lede:'Tell me who you are and what your company is building. I read every note myself.',
  fields:[NAME,EMAIL,{n:'company',l:'Company',req:1,ac:'organization'},{n:'role',l:'Your role',ac:'organization-title'},
   {n:'interest',l:'What do you have in mind?',t:'chips',req:1,full:1,opts:['Enterprise partnership','PrivacyPal for my company','Co-host a room','An introduction','Something else']},
   {n:'building',l:'What are you building?',t:'area',req:1,full:1,ph:'A few lines on the company, and where AI fits in it.'},
   {n:'timing',l:'Timing',full:1,ph:'A date, a deadline or an event, if there is one'}],
  next:'If there is a fit, my reply comes to {email} to set up a short conversation. If the timing is not right, I will tell you that too.'},
 partnership:{form:'Start a brand partnership',subject:'Brand partnership',org:'brand',
  eyebrow:'For brands',title:'Start a brand <em>partnership.</em>',photo:'lifestyle-breakers.jpg',pos:'50% 24%',posm:'50% 12%',
  lede:'Tell me about your brand and the one idea you have in mind. If there is a date, put it here.',
  fields:[NAME,EMAIL,{n:'brand',l:'Brand',req:1,ac:'organization'},{n:'site',l:'Website or Instagram',ph:'@handle or link'},
   {n:'type',l:'The kind of partnership',t:'chips',req:1,full:1,opts:['Technology brand','Luxury or fashion','Hospitality and travel','Event or launch','Images and press','Something else']},
   {n:'idea',l:'What you have in mind',t:'area',req:1,full:1,ph:'The idea, who it is for, and what success looks like.'},
   {n:'dates',l:'Dates or timing'},
   {n:'budget',l:'Budget',t:'select',opts:['Not set yet','Under $5,000','$5,000 to $15,000','$15,000 to $50,000','Over $50,000']}],
  next:'I read every brand note myself. If it is a fit, my reply comes to {email}, and the next step is a conversation, not a proposal. If it is not a fit, I will say so.'},
 hospitality:{form:'Hospitality and travel',subject:'Hospitality partnership',org:'property',
  eyebrow:'Hospitality and travel',title:'Hospitality <em>and travel.</em>',photo:'lifestyle-evening.jpg',pos:'50% 32%',posm:'50% 13%',
  lede:'Hotels, resorts and travel groups: tell me about the property, the place and the dates.',
  fields:[NAME,EMAIL,{n:'property',l:'Property or group',req:1,ac:'organization'},{n:'city',l:'City or destination',req:1},
   {n:'kind',l:'What you have in mind',t:'chips',req:1,full:1,opts:['A stay and coverage','An event or launch','An ongoing partnership','Something else']},
   {n:'dates',l:'Dates',ph:'Or a window'},{n:'site',l:'Website or Instagram',ph:'@handle or link'},
   {n:'more',l:'Tell me more',t:'area',full:1,ph:'The experience, the audience, and anything I should know.'}],
  next:'If it is a fit, my reply comes to {email}, and the next step is a conversation about dates and coverage. Gifted and paid stays always carry the disclosure the platform and the law require.'},
 booking:{form:'Book me: keynotes and media',subject:'Speaking and media',org:'org',
  eyebrow:'Keynotes and media',title:'Book me for <em>your stage.</em>',photo:'athens-keynote.jpg',pos:'64% 50%',posm:'66% 30%',
  lede:'Keynotes, panels, podcasts, interviews and features. Start with the date and the audience.',
  fields:[NAME,EMAIL,{n:'org',l:'Organization, show or publication',req:1,full:1,ac:'organization'},
   {n:'format',l:'Format',t:'chips',req:1,full:1,opts:['Keynote','Panel or fireside','Podcast','Interview or feature','Executive roundtable','Something else']},
   {n:'date',l:'Date',req:1,ph:'Or a window'},{n:'where',l:'Location',ph:'City, or virtual'},
   {n:'audience',l:'Audience',full:1,ph:'Who will be in the room, and how many'},
   {n:'more',l:'Anything else I should know',t:'area',full:1}],
  next:'I will check the date, and my reply comes to {email}. If it works, the next step is a short call about your audience.'},
 note:{form:'Write to me',subject:'A note from shayra.com',org:null,
  eyebrow:'Write to me',title:'Send me <em>a note.</em>',photo:'shayra-about.jpg',pos:'50% 22%',posm:'50% 12%',
  lede:'For anything that does not fit the other doors.',
  fields:[NAME,EMAIL,{n:'message',l:'Your note',t:'area',req:1,full:1}],
  next:'I read every note myself, and my reply comes to {email}.'}
};

function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

function field(kind,x){
  var id='cm-'+kind+'-'+x.n,opt=x.req?'':'<span class="cm-opt">Optional</span>',cls='cm-field'+(x.full?' full':'');
  if(x.t==='chips'){
    return '<fieldset class="'+cls+' cm-chipset"><legend class="cm-label">'+x.l+opt+'</legend><div class="cm-chips" role="radiogroup">'+
      x.opts.map(function(o){return '<label class="cm-chip"><input type="radio" name="'+x.n+'" value="'+esc(o)+'"/><span>'+esc(o)+'</span></label>'}).join('')+
      '</div><p class="cm-msg" id="'+id+'-m" aria-live="polite"></p></fieldset>';
  }
  var a=' id="'+id+'" name="'+x.n+'"'+(x.req?' required aria-required="true"':'')+(x.ac?' autocomplete="'+x.ac+'"':'')+
        (x.ph?' placeholder="'+esc(x.ph)+'"':'')+' aria-describedby="'+id+'-m"',input;
  if(x.t==='area')input='<textarea rows="4" maxlength="4000"'+a+'></textarea>';
  else if(x.t==='select')input='<select'+a+'><option value="">Choose one</option>'+x.opts.map(function(o){return '<option>'+esc(o)+'</option>'}).join('')+'</select>';
  else input='<input type="'+(x.t||'text')+'" maxlength="200"'+a+(x.t==='email'?' inputmode="email" spellcheck="false" autocapitalize="off"':'')+'/>';
  return '<div class="'+cls+'"><label class="cm-label" for="'+id+'">'+x.l+opt+'</label>'+input+'<p class="cm-msg" id="'+id+'-m" aria-live="polite"></p></div>';
}

function build(kind){
  var c=FORMS[kind],id='cm-'+kind;
  var m=d.createElement('div');
  m.className='cm';m.id=id;m.hidden=true;
  m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-labelledby',id+'-t');
  m.innerHTML=
   '<div class="cm-scrim" data-close></div>'+
   '<div class="cm-panel">'+
    '<figure class="cm-photo" aria-hidden="true" style="--pos:'+(c.pos||'50% 30%')+';--posm:'+(c.posm||'50% 15%')+'"><img src="'+IMG+c.photo+'" alt=""/></figure>'+
    '<button type="button" class="cm-x" data-close aria-label="Close"><i></i><i></i></button>'+
    '<div class="cm-body">'+
     '<div class="cm-form-wrap">'+
      '<p class="eyebrow num">'+c.eyebrow+'</p><h2 id="'+id+'-t" tabindex="-1">'+c.title+'</h2><p class="cm-lede">'+c.lede+'</p>'+
      '<form novalidate>'+
       '<div class="cm-grid">'+c.fields.map(function(x){return field(kind,x)}).join('')+'</div>'+
       '<div class="cm-hp" aria-hidden="true"><label>Leave this box empty <input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off"/></label></div>'+
       '<div class="cm-check"><p class="cm-label">One quick check</p><div class="cm-cap"></div></div>'+
       '<p class="cm-err" role="alert"></p>'+
       '<div class="cm-actions"><button type="submit" class="button solid cm-send">Send <span>→</span></button>'+
       '<p class="cm-fine">I use your details only to reply to you. This form is protected by hCaptcha.</p></div>'+
      '</form>'+
     '</div>'+
     '<div class="cm-done" hidden tabindex="-1">'+
      '<p class="eyebrow num">Received</p><h2>Thank you, <em class="cm-first"></em></h2>'+
      '<p class="cm-done-main">Your note is with me.</p><p class="cm-done-next"></p>'+
      '<p class="cm-done-sub">While you wait, the backstage pass is on Instagram and the thinking is on LinkedIn.</p>'+
      '<div class="cm-actions"><a class="button solid" href="'+IG+'" target="_blank" rel="noreferrer">Instagram <span>↗</span></a>'+
      '<a class="button" href="'+LI+'" target="_blank" rel="noreferrer">LinkedIn <span>↗</span></a></div>'+
      '<button type="button" class="cm-closelink" data-close>Close</button>'+
     '</div>'+
    '</div>'+
   '</div>';
  d.body.appendChild(m);
  wire(m,kind);
  return m;
}

function value(m,x){
  if(x.t==='chips'){var r=m.querySelector('input[name="'+x.n+'"]:checked');return r?r.value:''}
  var e=m.querySelector('[name="'+x.n+'"]');return e?e.value.trim():'';
}
function check(m,kind,x){
  var v=value(m,x),msg='';
  if(x.req&&!v)msg=x.t==='chips'?'Please choose one.':'Please fill this in.';
  else if(x.t==='email'&&v&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))msg='That email address does not look complete.';
  var id='cm-'+kind+'-'+x.n,p=d.getElementById(id+'-m'),inp=d.getElementById(id);
  p.textContent=msg;p.parentNode.classList.toggle('bad',!!msg);
  if(inp){if(msg)inp.setAttribute('aria-invalid','true');else inp.removeAttribute('aria-invalid')}
  return !msg;
}

/* hCaptcha loads only when a form first opens */
var cap={state:0,q:[]};   // 0 not asked, 1 loading, 2 ready, 3 failed
window.shCaptchaReady=function(){cap.state=2;flush()};
function flush(){var q=cap.q;cap.q=[];q.forEach(function(f){f(cap.state===2)})}
function needCaptcha(cb){
  if(cap.state===2&&window.hcaptcha)return cb(true);
  cap.q.push(cb);
  if(cap.state===1)return;
  if(cap.state===3){flush();return}
  cap.state=1;
  var s=d.createElement('script');
  s.src='https://js.hcaptcha.com/1/api.js?render=explicit&onload=shCaptchaReady&recaptchacompat=off';
  s.async=true;s.onerror=function(){cap.state=3;flush()};
  d.head.appendChild(s);
  setTimeout(function(){if(cap.state===1){cap.state=3;flush()}},20000);
}
function renderCaptcha(m){
  needCaptcha(function(ok){
    var box=m.querySelector('.cm-cap');
    if(ok&&m._wid==null){
      try{m._wid=hcaptcha.render(box,{sitekey:SITEKEY,theme:'light','callback':function(){m.querySelector('.cm-check').classList.remove('bad');var e=m.querySelector('.cm-err');if(/quick check/.test(e.textContent))e.innerHTML=''}})}catch(e){}
    }else if(!ok&&!box.textContent){
      box.innerHTML='<p class="cm-capfail">The spam check could not load here. You can still reach me at <a href="mailto:'+TO+'">'+TO+'</a>.</p>';
    }
  });
}

function wire(m,kind){
  var c=FORMS[kind],form=m.querySelector('form'),btn=m.querySelector('.cm-send'),err=m.querySelector('.cm-err');
  function say(html,info){err.innerHTML=html||'';err.classList.toggle('info',!!info)}
  form.addEventListener('input',function(e){
    var x=c.fields.filter(function(f){return f.n===e.target.name})[0];
    if(x&&e.target.closest('.bad'))check(m,kind,x);
  });
  form.addEventListener('change',function(e){
    var x=c.fields.filter(function(f){return f.n===e.target.name})[0];
    if(x&&x.t==='chips')check(m,kind,x);
  });
  form.addEventListener('submit',function(e){
    e.preventDefault();
    if(m._busy)return;
    say('');
    var firstBad=null;
    c.fields.forEach(function(x){if(!check(m,kind,x)&&!firstBad)firstBad=x});
    if(firstBad){
      var t=d.getElementById('cm-'+kind+'-'+firstBad.n)||m.querySelector('input[name="'+firstBad.n+'"]');
      if(t)t.focus();
      say('A few details are still needed.');
      return;
    }
    var data={};c.fields.forEach(function(x){var v=value(m,x);if(v)data[x.n]=v});
    if(form.elements.botcheck&&form.elements.botcheck.checked){done(m,kind,data);return}   // a bot filled the hidden box
    if(!ACCESS_KEY){viaEmail(m,kind,data,say);return}
    var token=(window.hcaptcha&&m._wid!=null)?hcaptcha.getResponse(m._wid):'';
    if(!token){
      m.querySelector('.cm-check').classList.add('bad');
      say(cap.state===3?'The spam check could not load, so this form cannot send. Please write to me at <a href="mailto:'+TO+'">'+TO+'</a>.'
                       :'Please complete the quick check, then press Send.');
      return;
    }
    var org=c.org&&data[c.org];
    var payload={access_key:ACCESS_KEY,subject:c.subject+': '+data.name+(org?', '+org:''),from_name:'shayra.com',
                 name:data.name,email:data.email,'Form':c.form};
    c.fields.forEach(function(x){if(x.n!=='name'&&x.n!=='email'&&data[x.n])payload[x.l]=data[x.n]});
    payload['Sent from']=location.href.split('#')[0];
    payload['h-captcha-response']=token;
    busy(true);
    // a plain form post (no custom headers), so the browser sends it in one request with no preflight
    var fd=new FormData();Object.keys(payload).forEach(function(k){fd.append(k,payload[k])});
    var fallback=' Please try again, or <a href="'+mailtoHref(kind,data).replace(/"/g,'&quot;')+'">send it from your email app</a> to '+TO+'.';
    fetch('https://api.web3forms.com/submit',{method:'POST',body:fd})
      .then(function(r){return r.json().catch(function(){return {success:false}})})
      .then(function(j){
        if(j&&j.success){done(m,kind,data)}
        else{say('Your note did not send.'+fallback);resetCaptcha(m)}
      },function(){
        say('Your note did not send: the connection dropped.'+fallback);resetCaptcha(m);
      })
      .then(function(){busy(false)});
  });
  function busy(on){
    m._busy=on;btn.setAttribute('aria-busy',on?'true':'false');btn.disabled=on;
    btn.firstChild.nodeValue=on?'Sending ':'Send ';
  }
}
function resetCaptcha(m){try{if(window.hcaptcha&&m._wid!=null)hcaptcha.reset(m._wid)}catch(e){}}

function mailtoHref(kind,data){
  var c=FORMS[kind],lines=[];
  c.fields.forEach(function(x){if(data[x.n])lines.push(x.l+': '+data[x.n])});
  var org=c.org&&data[c.org];
  return 'mailto:'+TO+'?subject='+encodeURIComponent(c.subject+': '+data.name+(org?', '+org:''))+'&body='+encodeURIComponent(lines.join('\n\n'));
}
function viaEmail(m,kind,data,say){
  location.href=mailtoHref(kind,data);
  say('Your email app should open with this note ready to send to <a href="mailto:'+TO+'">'+TO+'</a>. If it does not, write to me there.',true);
}

function done(m,kind,data){
  var c=FORMS[kind],first=(data.name||'').split(/\s+/)[0]||'';
  m.querySelector('.cm-first').textContent=(first||'truly')+'.';
  m.querySelector('.cm-done-next').textContent=c.next.replace('{email}',data.email||'your inbox');
  var pn=m.querySelector('.cm-panel');if(innerWidth>820)pn.style.minHeight=pn.offsetHeight+'px';   // the thank-you keeps the form's size
  m.querySelector('.cm-form-wrap').hidden=true;
  var dn=m.querySelector('.cm-done');dn.hidden=false;
  m.querySelector('.cm-body').scrollTop=0;
  m._sent=true;
  dn.focus();
}
function resetForm(m,kind){
  m.querySelector('form').reset();
  m.querySelectorAll('.bad').forEach(function(b){b.classList.remove('bad')});
  m.querySelectorAll('.cm-msg').forEach(function(p){p.textContent=''});
  m.querySelector('.cm-err').innerHTML='';
  m.querySelector('.cm-done').hidden=true;m.querySelector('.cm-form-wrap').hidden=false;
  m.querySelector('.cm-panel').style.minHeight='';
  resetCaptcha(m);m._sent=false;
}

/* open, close, keep focus inside */
var current=null,lastFocus=null,timer=null;
function focusables(m){return [].slice.call(m.querySelectorAll('a[href],button:not([disabled]),input:not([type=hidden]):not([tabindex="-1"]),select,textarea,iframe,[tabindex]:not([tabindex="-1"])')).filter(function(e){return e.offsetParent!==null||e===d.activeElement})}
function open(kind,pick,trigger){
  if(!FORMS[kind])return;
  var m=d.getElementById('cm-'+kind)||build(kind);
  if(current&&current!==m)close(true);
  clearTimeout(timer);
  lastFocus=trigger||d.activeElement;
  if(m._sent)resetForm(m,kind);
  if(pick){
    var r=[].slice.call(m.querySelectorAll('.cm-chip input')).filter(function(i){return i.value===pick})[0];
    if(r)r.checked=true;
  }
  var sb=innerWidth-h.clientWidth;if(sb>0)d.body.style.paddingRight=sb+'px';
  h.classList.add('cm-lock');
  m.hidden=false;void m.offsetWidth;m.classList.add('open');
  current=m;
  renderCaptcha(m);
  setTimeout(function(){
    var t=coarse?m.querySelector('.cm-form-wrap:not([hidden]) h2, .cm-done:not([hidden])'):m.querySelector('.cm-form-wrap:not([hidden]) input:not([type=checkbox]):not([type=radio]), .cm-done:not([hidden])');
    (t||m.querySelector('.cm-x')).focus({preventScroll:true});
  },rm?0:160);
}
function close(instant){
  var m=current;if(!m)return;current=null;
  m.classList.remove('open');
  var fin=function(){m.hidden=true;h.classList.remove('cm-lock');d.body.style.paddingRight=''};
  if(instant||rm)fin();else timer=setTimeout(fin,520);
  if(lastFocus&&lastFocus.focus)try{lastFocus.focus({preventScroll:true})}catch(e){}
  if(/^#form-/.test(location.hash)&&history.replaceState)history.replaceState(null,'',location.pathname+location.search);
}
d.addEventListener('click',function(e){
  if(current&&e.target.closest&&e.target.closest('[data-close]')&&current.contains(e.target)){e.preventDefault();close();return}
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var t=e.target.closest&&e.target.closest('[data-form]');
  if(!t||!FORMS[t.getAttribute('data-form')])return;
  e.preventDefault();
  open(t.getAttribute('data-form'),t.getAttribute('data-pick'),t);
});
d.addEventListener('keydown',function(e){
  if(!current)return;
  if(e.key==='Escape'){e.preventDefault();close();return}
  if(e.key==='Tab'){
    var f=focusables(current);if(!f.length)return;
    var a=f[0],z=f[f.length-1];
    if(e.shiftKey&&(d.activeElement===a||!current.contains(d.activeElement))){e.preventDefault();z.focus()}
    else if(!e.shiftKey&&d.activeElement===z){e.preventDefault();a.focus()}
  }
});
function fromHash(){var k=(location.hash.match(/^#form-(\w+)$/)||[])[1];if(k&&FORMS[k])open(k)}
addEventListener('hashchange',fromHash);
fromHash();
})();
