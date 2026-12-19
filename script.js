/* ---------- your settings: fill in the blanks ---------- */
var CONFIG = {
  links: {
    github: 'https://github.com/Developer-Who-Have-A-Past',
    linkedin: '',      // e.g. 'https://www.linkedin.com/in/your-id'
    interiorDemo: '', interiorCode: '',
    musicDemo: '',    musicCode: ''
  },
  formEndpoint: '',    // e.g. a Formspree URL. Empty = open the visitor's email app instead
  visitorEndpoint: '', // URL returning {"count": 123}. Empty = counter stays hidden
  email: 'Akmonuk@gmail.com'
};

(function(){
  var root = document.documentElement;
  function $(id){ return document.getElementById(id); }
  function all(sel){ return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  /* ---------- theme (same localStorage key as before; dark by default) ---------- */
  var btn = $('themeToggle');
  if(btn) btn.addEventListener('click', function(){
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try{ localStorage.setItem('theme', next); }catch(e){}
  });

  /* ---------- external links: an empty URL hides the link, or greys out a project button ---------- */
  all('[data-link]').forEach(function(a){
    var url = CONFIG.links[a.getAttribute('data-link')];
    if(url){
      a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
      if(a.hasAttribute('data-text')) a.textContent = url.replace(/^https?:\/\/(www\.)?[^\/]+/, '').replace(/\/$/, '');
    }else if(a.hasAttribute('data-hide')){
      var row = a.closest('[data-row]');
      (row || a).hidden = true;
    }else{
      a.setAttribute('aria-disabled', 'true'); a.title = 'Link coming soon';
    }
  });

  /* ---------- mobile menu ---------- */
  var menu = $('menuToggle'), nav = $('navlinks');
  function setMenu(open){
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  if(menu){
    menu.addEventListener('click', function(){ setMenu(!nav.classList.contains('open')); });
    nav.addEventListener('click', function(e){ if(e.target.tagName === 'A') setMenu(false); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape') setMenu(false); });
  }

  /* ---------- scroll reveal + active nav link ---------- */
  var reveals = all('.reveal');
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
    }, {threshold:0.08});
    reveals.forEach(function(el){ io.observe(el); });

    var spy = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(!en.isIntersecting) return;
        all('.navlinks a').forEach(function(a){ a.classList.toggle('active', a.hash === '#' + en.target.id); });
      });
    }, {rootMargin:'-40% 0px -55% 0px'});
    all('main section[id]').forEach(function(s){ spy.observe(s); });
  }else{
    reveals.forEach(function(el){ el.classList.add('in'); });
  }

  /* ---------- tech marquee: duplicate the list once so the loop is seamless ---------- */
  var track = $('track');
  if(track) Array.prototype.slice.call(track.children).forEach(function(li){
    var copy = li.cloneNode(true); copy.setAttribute('aria-hidden', 'true'); track.appendChild(copy);
  });

  /* ---------- cursor bubble over highlight cards (mouse only) ---------- */
  var bubble = $('bubble');
  if(bubble && window.matchMedia('(hover:hover) and (pointer:fine)').matches){
    all('.hl').forEach(function(card){
      card.addEventListener('mousemove', function(e){
        bubble.textContent = card.getAttribute('data-mark');
        bubble.style.transform = 'translate(' + (e.clientX + 14) + 'px,' + (e.clientY - 66) + 'px)';
        bubble.classList.add('on');
      });
      card.addEventListener('mouseleave', function(){ bubble.classList.remove('on'); });
    });
    window.addEventListener('scroll', function(){ bubble.classList.remove('on'); }, {passive:true});
  }

  /* ---------- ambient sound: generated with Web Audio, so no audio file is needed ---------- */
  var sound = $('soundToggle');
  var AudioCtx = window.AudioContext || window.webkitAudioContext;
  if(sound && !AudioCtx) sound.hidden = true;
  if(sound && AudioCtx){
    var ctx, gain;
    sound.addEventListener('click', function(){
      var on = sound.getAttribute('aria-pressed') !== 'true';
      if(!ctx){ // created on first click: browsers block audio before a user gesture
        ctx = new AudioCtx();
        gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);
        [110, 164.81, 220.5].forEach(function(freq){
          var osc = ctx.createOscillator();
          osc.frequency.value = freq; osc.connect(gain); osc.start();
        });
      }
      ctx.resume();
      gain.gain.setTargetAtTime(on ? 0.025 : 0, ctx.currentTime, 0.4);
      sound.setAttribute('aria-pressed', String(on));
    });
  }

  /* ---------- visitor counter (only shows a real number) ---------- */
  var visitors = $('visitors');
  if(visitors && CONFIG.visitorEndpoint){
    fetch(CONFIG.visitorEndpoint).then(function(r){ return r.json(); }).then(function(d){
      if(typeof d.count !== 'number') return;
      visitors.textContent = '● ' + d.count.toLocaleString() + ' visitors';
      visitors.hidden = false;
    }).catch(function(){});
  }

  /* ---------- contact form ---------- */
  var form = $('contactForm');
  if(form){
    var status = $('formStatus');
    var say = function(text, bad){ status.textContent = text; status.classList.toggle('bad', !!bad); };
    var check = function(field){
      var value = field.value.trim(), msg = '';
      if(field.required && !value) msg = 'This field is required.';
      else if(field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) msg = 'Enter a valid email address.';
      var err = field.parentNode.querySelector('.err');
      if(err) err.textContent = msg;
      field.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    };
    form.addEventListener('input', function(e){
      if(e.target.getAttribute('aria-invalid') === 'true') check(e.target);
      say('');
    });
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var fields = Array.prototype.slice.call(form.querySelectorAll('input,textarea'));
      var bad = fields.filter(function(f){ return !check(f); });
      if(bad.length){ bad[0].focus(); say('Please fix the highlighted fields.', true); return; }

      var el = form.elements;
      var name = el.namedItem('name').value.trim(), email = el.namedItem('email').value.trim(),
          subject = el.namedItem('subject').value.trim() || 'Portfolio enquiry from ' + name,
          message = el.namedItem('message').value.trim();

      if(!CONFIG.formEndpoint){
        window.location.href = 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent(subject) +
          '&body=' + encodeURIComponent(message + '\n\n— ' + name + ' (' + email + ')');
        say('Your email app should open. Press send there to deliver the message.');
        return;
      }
      var submit = form.querySelector('button[type="submit"]'), label = submit.textContent;
      submit.disabled = true; submit.textContent = 'Sending…';
      fetch(CONFIG.formEndpoint, {
        method:'POST',
        headers:{'Content-Type':'application/json', 'Accept':'application/json'},
        body: JSON.stringify({name:name, email:email, subject:subject, message:message})
      }).then(function(r){
        if(!r.ok) throw new Error(r.status);
        form.reset(); say('Message sent. Thank you!');
      }).catch(function(){
        say('Could not send. Please email ' + CONFIG.email + ' directly.', true);
      }).then(function(){ submit.disabled = false; submit.textContent = label; });
    });
  }

  /* ---------- resume page: tabs, copy, print ---------- */
  var tabs = all('[role="tab"]');
  function selectTab(tab){
    tabs.forEach(function(t){
      var on = t === tab;
      t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
      $(t.getAttribute('aria-controls')).hidden = !on;
    });
    window.scrollTo(0, 0);
  }
  tabs.forEach(function(t, i){
    t.addEventListener('click', function(){ selectTab(t); });
    t.addEventListener('keydown', function(e){
      if(e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      var other = tabs[(i + 1) % tabs.length]; selectTab(other); other.focus();
    });
  });
  var copy = $('copyBtn');
  if(copy) copy.addEventListener('click', function(){
    var text = $('llmText').textContent;
    var done = function(ok){
      copy.textContent = ok ? '✓ Copied' : 'Press Ctrl+C';
      setTimeout(function(){ copy.textContent = '⧉ Copy all'; }, 2000);
    };
    var fallback = function(){ // select the text so it can be copied by hand
      var range = document.createRange(); range.selectNodeContents($('llmText'));
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
      done(false);
    };
    if(navigator.clipboard) navigator.clipboard.writeText(text).then(function(){ done(true); }, fallback);
    else fallback();
  });
  var print = $('printBtn');
  if(print) print.addEventListener('click', function(){ window.print(); });
})();
