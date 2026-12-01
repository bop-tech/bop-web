/*!
 * BoP Night — "The Big BoP" entrance + living night hero
 *
 * Act 1–4 (intro, ~4.4s): the visitor's city at night; two strangers (Business blue, Pleasure pink)
 * spiral in, collide, and burst into the dotted BoP wordmark.
 * Act 5: the logo explodes; some dots fly past camera, the rest settle over the city as people.
 * The intro canvas then becomes the hero background: the city keeps moving, people drift,
 * and every few seconds two of them meet and get BoP'd with a plan card. Click the night to BoP a pair.
 *
 * Ported from the standalone prototype (bop-entrance.js) into an ES module for Next.js.
 * Usage: const night = startBopNight({ city: 'seoul', autoplay: false }); … night.stop();
 * Mark the hero:      <section data-bop-night> … </section>      (it becomes dark; keep its own background transparent)
 * Keep cards off copy: data-bop-avoid on the headline/CTA block
 * Rise-in on reveal:  data-bop-rise + style="--i:N"
 * Options: { once, autoplay, city, media, wordmark, avoid, meetEvery, … }
 * Returns { play, stop }  ·  document event 'bop:entered'
 */
export function startBopNight(options) {
  var cfg = Object.assign({
    wordmark: '/bop-wordmark.png',
    once: false,              // true = intro once per browser session; later visits get the living hero only
    autoplay: true,
    ink: '#0A0A12',
    business: '#2B79BA',
    pleasure: '#EC3A86',
    labels: null,
    tagline: true,
    media: 'bop-media/',
    city: null,
    hero: '[data-bop-night]',
    avoid: '[data-bop-avoid]',
    meetEvery: 2600
  }, options || {});

  // One grade, many cities. The visitor's time zone picks the plate, the strangers and the plans.
  var CITIES = {
    seoul: { tz: 'Asia/Seoul', name: 'Seoul',
      labels: ['a founder in Seongsu', 'a producer in Hongdae'],
      // [title, time, place, category: 'b' Business · 'p' Pleasure · 'both']
      plans: [
        ['Drinks and a Premier League match', 'Sat 9:30 PM', 'Itaewon', 'p'],
        ['Sunday brunch', 'Sun 11:30 AM', 'Yeonnam', 'p'],
        ['Creative collaboration', 'Sat 2:00 PM', 'Seongsu', 'both'],
        ['Coffee date', 'Sat 3:00 PM', 'Seochon', 'p'],
        ['Basketball game', 'Sat 4:00 PM', 'Jamsil', 'p'],
        ['Pickup football game', 'Sun 4:00 PM', 'Sangam', 'p'],
        ['After-work gym session', 'Wed 7:00 PM', 'Gangnam', 'p'],
        ['A DJ show', 'Fri 10:00 PM', 'Hongdae', 'p'],
        ['Girls\u2019 night out', 'Fri 8:00 PM', 'Hannam', 'p'],
        ['Weekend music festival', 'Sat 2:00 PM', 'Olympic Park', 'p'],
        ['Song writing session', 'Sat 1:00 AM', 'Gangnam', 'both'],
        ['Easy 5K by the Han River', 'Sat 8:00 AM', 'Yeouido', 'p'],
        ['Coffee with a founder', 'Wed 4:00 PM', 'COEX', 'b'],
        ['Karaoke night', 'Fri 9:00 PM', 'Hapjeong', 'p'],
        ['Design critique', 'Thu 12:30 PM', 'Euljiro', 'b'],
        ['Board game night', 'Sun 6:00 PM', 'Hongdae', 'p'],
        ['Beat-making session', 'Sat 3:00 PM', 'Mangwon', 'both'],
        ['Saturday morning Pilates', 'Sat 10:00 AM', 'Seongsu', 'p'],
        ['Yoga by the Han River', 'Sun 9:00 AM', 'Yeouido', 'p']] },
    tokyo: { tz: 'Asia/Tokyo', name: 'Tokyo',
      labels: ['a designer in Shibuya', 'a DJ in Shimokitazawa'],
      plans: [['Coffee with a founder', 'Wed 8:30', 'Shibuya', 'b'], ['Record digging', 'Sat 2:00', 'Shimokitazawa', 'p'],
        ['Pitch practice', 'Thu 7:00', 'Roppongi', 'b'], ['Night run round the palace', 'Tue 9:00', 'Chiyoda', 'p'],
        ['Izakaya after work', 'Fri 7:30', 'Ebisu', 'both'], ['Design critique', 'Mon 12:30', 'Daikanyama', 'b']] },
    london: { tz: 'Europe/London', name: 'London',
      labels: ['a founder in Shoreditch', 'a producer in Peckham'],
      plans: [['Coffee with a founder', 'Wed 8:30', 'Shoreditch', 'b'], ['Saturday 5K', 'Sat 9:00', 'Victoria Park', 'p'],
        ['Design critique', 'Thu 12:30', 'Clerkenwell', 'b'], ['Pub quiz', 'Thu 7:30', 'Peckham', 'p'],
        ['Portfolio swap over pints', 'Fri 6:30', 'Soho', 'both'], ['Sunday roast and ideas', 'Sun 1:00', 'Hackney', 'both']] },
    la: { tz: 'America/Los_Angeles', name: 'Los Angeles',
      labels: ['a founder in Venice', 'a producer in Silver Lake'],
      plans: [['Sunrise hike', 'Sat 7:00', 'Griffith Park', 'p'], ['Coffee with a founder', 'Wed 9:00', 'Venice', 'b'],
        ['Studio session', 'Fri 8:00', 'Silver Lake', 'both'], ['Pitch practice', 'Thu 6:30', 'Arts District', 'b'],
        ['Beach volleyball', 'Sun 4:00', 'Santa Monica', 'p'], ['Taco crawl', 'Fri 7:30', 'Highland Park', 'p']] },
    singapore: { tz: 'Asia/Singapore', name: 'Singapore',
      labels: ['a founder in Tanjong Pagar', 'a DJ in Kampong Glam'],
      plans: [['Coffee with a founder', 'Wed 8:30', 'Tanjong Pagar', 'b'], ['Morning run', 'Sat 7:00', 'Marina Bay', 'p'],
        ['Design critique', 'Thu 12:30', 'Kampong Glam', 'b'], ['Rooftop drinks', 'Fri 7:30', 'Ann Siang Hill', 'both'],
        ['Hawker dinner', 'Sun 6:30', 'Maxwell', 'p'], ['Pitch practice', 'Tue 7:00', 'one-north', 'b']] }
  };
  function pickCity() {
    var h = (location.hash || '').slice(1).toLowerCase();
    if (CITIES[h]) return h;
    if (cfg.city && CITIES[cfg.city]) return cfg.city;
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    if (/^Asia\/Tokyo/.test(tz)) return 'tokyo';
    if (/^Asia\/(Singapore|Kuala_Lumpur|Jakarta|Bangkok|Manila|Ho_Chi_Minh|Saigon|Kuching|Makassar|Phnom_Penh|Vientiane|Yangon)/.test(tz)) return 'singapore';
    if (/^(Europe|Africa|Atlantic)\//.test(tz)) return 'london';
    if (/^(America|US)\/|^Pacific\/Honolulu/.test(tz)) return 'la';
    return 'seoul';
  }

  var WORDMARK = cfg.wordmark;
  var KEY = 'bop-entrance-seen';
  var root = document.documentElement;
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FONT = 'ui-sans-serif,-apple-system,BlinkMacSystemFont,"Helvetica Neue",Arial,sans-serif';

  // ---------- styles ----------
  var css = '' +
    'html.bop-lock{overflow:hidden}' +
    'html.bop-cover::after{content:"";position:fixed;inset:0;background:' + cfg.ink + ';z-index:2147482999}' +
    cfg.hero + '{position:relative;isolation:isolate;background:' + cfg.ink + ';color:#fff;overflow:hidden}' +
    '.bop-entrance{position:fixed;inset:0;z-index:2147483000;cursor:default;-webkit-tap-highlight-color:transparent}' +
    cfg.hero + '>.bop-entrance{position:absolute;inset:0;z-index:-1;pointer-events:none}' +
    '.bop-entrance canvas{position:absolute;inset:0;width:100%;height:100%;display:block}' +
    '.bop-entrance .bop-tag{position:absolute;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:14px;' +
      'font:600 13px/1 ' + FONT + ';letter-spacing:.38em;text-transform:uppercase;color:rgba(255,255,255,.78);opacity:0;transform:translateY(10px);' +
      'transition:opacity .55s ease,transform .8s cubic-bezier(.16,1,.3,1);pointer-events:none}' +
    '.bop-entrance .bop-tag.on{opacity:1;transform:none}' +
    '.bop-entrance .bop-tag .b{color:#5AA2DE}.bop-entrance .bop-tag .p{color:#F46AA6}' +
    '.bop-entrance .bop-tag i{width:4px;height:4px;border-radius:50%;background:rgba(255,255,255,.35)}' +
    '.bop-entrance .bop-skip{position:absolute;right:20px;bottom:calc(20px + env(safe-area-inset-bottom,0px));font:500 13px/1 ' + FONT + ';' +
      'color:rgba(255,255,255,.6);background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.16);border-radius:999px;padding:9px 15px;cursor:pointer;transition:opacity .3s,border-color .2s}' +
    '.bop-entrance .bop-skip:hover{border-color:rgba(255,255,255,.4);color:#fff}' +
    '.bop-entrance .bop-skip:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    '.bop-entrance.opening .bop-skip{opacity:0;pointer-events:none}' +
    '.bop-entrance.fade{transition:opacity .6s ease;opacity:0}' +
    // plan cards that pop when two people meet
    '.bop-card{position:absolute;display:flex;gap:10px;align-items:flex-start;padding:10px 14px 11px 12px;border-radius:14px;' +
      'background:rgba(14,14,26,.62);-webkit-backdrop-filter:blur(12px) saturate(140%);backdrop-filter:blur(12px) saturate(140%);' +
      'border:1px solid rgba(255,255,255,.14);box-shadow:0 12px 40px rgba(0,0,0,.45);color:#fff;white-space:nowrap;' +
      'font:500 12.5px/1.3 ' + FONT + ';opacity:0;transform:translate(-50%,calc(-100% - 6px)) scale(.92);transform-origin:50% 100%;' +
      'transition:opacity .45s ease,transform .7s cubic-bezier(.16,1,.3,1);pointer-events:none}' +
    '.bop-card.below{transform:translate(-50%,6px) scale(.92);transform-origin:50% 0}' +
    '.bop-card.on{opacity:1;transform:translate(-50%,calc(-100% - 16px)) scale(1)}' +
    '.bop-card.below.on{transform:translate(-50%,16px) scale(1)}' +
    '.bop-card i{flex:none;width:9px;height:9px;border-radius:50%;margin-top:5px;background:' + cfg.business + '}' +
    '.bop-card.k-p i{background:' + cfg.pleasure + '}' +
    '.bop-card.k-both i{background:linear-gradient(90deg,' + cfg.business + ' 50%,' + cfg.pleasure + ' 50%)}' +
    '.bop-card em{display:inline-block;font-style:normal;font-weight:700;font-size:10px;letter-spacing:.14em;text-transform:uppercase;' +
      'padding:3px 7px;border-radius:99px;margin-bottom:5px;background:linear-gradient(90deg,' + cfg.business + ',' + cfg.pleasure + ');color:#fff}' +
    '.bop-card b{display:block;font-weight:700;font-size:14px;letter-spacing:-.005em}' +
    '.bop-card span{color:rgba(255,255,255,.62)}' +
    '.bop-loc{position:absolute;left:24px;bottom:calc(22px + env(safe-area-inset-bottom,0px));font:600 11px/1 ' + FONT + ';letter-spacing:.24em;' +
      'text-transform:uppercase;color:rgba(255,255,255,.55);display:flex;gap:10px;align-items:center;opacity:0;transition:opacity 1s ease .4s}' +
    '.bop-loc.on{opacity:1}' +
    '.bop-loc i{width:6px;height:6px;border-radius:50%;background:linear-gradient(90deg,' + cfg.business + ' 50%,' + cfg.pleasure + ' 50%);' +
      'box-shadow:0 0 10px rgba(236,58,134,.6);animation:bopPulse 2.4s ease-in-out infinite}' +
    '@keyframes bopPulse{50%{opacity:.35}}' +
    '@media (max-width:640px){.bop-loc{left:auto;right:18px;bottom:auto;top:78px}}' +
    'html.bop-intro [data-bop-rise]{opacity:0;transform:translateY(28px)}' +
    'html.bop-done [data-bop-rise]{opacity:1;transform:none;transition:opacity .9s ease,transform 1.25s cubic-bezier(.16,1,.3,1);transition-delay:calc(var(--i,0) * 85ms)}' +
    '@media (prefers-reduced-motion:reduce){.bop-card,.bop-loc{transition:none}.bop-loc i{animation:none}}';
  var style = document.getElementById('bop-entrance-css') || document.createElement('style');
  style.id = 'bop-entrance-css';
  style.textContent = css;
  (document.head || root).appendChild(style);

  function seen() { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function markSeen() { try { sessionStorage.setItem(KEY, '1'); } catch (e) {} }

  var wantIntro = cfg.autoplay && !reduced && !(cfg.once && seen());
  if (wantIntro) root.classList.add('bop-intro', 'bop-cover', 'bop-lock');

  // ---------- helpers ----------
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeInOut(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function hexA(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var img = new Image();
  img.src = WORDMARK;
  var imgReady = (img.decode ? img.decode() : new Promise(function (r) { img.onload = r; })).catch(function () {});

  var current = null;   // the running show, so a replay can tear it down

  function reveal() {
    root.classList.remove('bop-intro');
    void root.offsetWidth;
    root.classList.add('bop-done');
  }

  // ---------- the show ----------
  // intro=true: full entrance, then hand off to the hero. intro=false: living hero only.
  function start(intro) {
    if (current) current.stop();
    var hero = document.querySelector(cfg.hero);
    if (!intro && !hero) return;
    var still = reduced;

    var city = pickCity(), C = CITIES[city], labels = cfg.labels || C.labels;
    // Page-language overrides (e.g. the Korean page passes Korean plan cards and city name).
    if (cfg.cityName || cfg.plans) C = Object.assign({}, C, cfg.cityName ? { name: cfg.cityName } : {}, cfg.plans ? { plans: cfg.plans } : {});
    var planIx = Math.floor(Math.random() * C.plans.length);

    if (intro) {
      root.classList.remove('bop-done');
      root.classList.add('bop-intro', 'bop-lock');
      try { scrollTo(0, 0); } catch (e) {}
    }

    var wrap = document.createElement('div');
    wrap.className = 'bop-entrance';
    wrap.setAttribute('data-city', city);
    wrap.innerHTML = '<canvas aria-hidden="true"></canvas>' +
      (intro && cfg.tagline ? '<div class="bop-tag" aria-hidden="true"><span class="b">Business</span><i></i><span>or</span><i></i><span class="p">Pleasure</span></div>' : '') +
      (intro ? '<button class="bop-skip" type="button">Skip intro</button>' : '') +
      '<div class="bop-loc"><i></i><span></span></div>';
    var mounted = false;
    if (intro) {
      wrap.style.background = cfg.ink;
      document.body.appendChild(wrap);
      root.classList.remove('bop-cover');
    } else {
      hero.insertBefore(wrap, hero.firstChild);
      mounted = true;
    }
    var cv = wrap.querySelector('canvas'), ctx = cv.getContext('2d');
    var tag = wrap.querySelector('.bop-tag'), skipBtn = wrap.querySelector('.bop-skip');
    var loc = wrap.querySelector('.bop-loc'), locText = loc.querySelector('span');

    // local clock: a real time in a real city
    function tick() {
      var tm = '';
      try { tm = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: C.tz }).format(new Date()); } catch (e) {}
      locText.textContent = C.name + (tm ? ' · ' + tm : '');
    }
    tick();
    var clock = setInterval(tick, 15000);

    // city plate
    var vid = null, poster = null;
    if (cfg.media) {
      poster = new Image(); poster.src = cfg.media + city + '.jpg';
      if (!still) {
        vid = document.createElement('video');
        vid.muted = true; vid.defaultMuted = true; vid.playsInline = true; vid.loop = true; vid.preload = 'auto';
        vid.setAttribute('muted', ''); vid.setAttribute('playsinline', ''); vid.setAttribute('aria-hidden', 'true');
        vid.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none';
        vid.src = cfg.media + city + '.mp4';
        document.body.appendChild(vid);
        var pp = vid.play(); if (pp && pp.catch) pp.catch(function () {});
      }
    }

    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var W, H, S;
    function size() {
      if (mounted) { W = hero.clientWidth; H = hero.clientHeight; } else { W = innerWidth; H = innerHeight; }
      S = Math.min(W, H) / 760;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    }
    size();

    function drawCover(src, sw, sh, zoom, alpha) {
      if (!sw || !sh) return;
      var sc = Math.max(W / sw, H / sh) * zoom, dw = sw * sc, dh = sh * sc;
      ctx.globalAlpha = alpha;
      ctx.drawImage(src, (W - dw) / 2, (H - dh) * .45, dw, dh);
      ctx.globalAlpha = 1;
    }

    // timeline (ms)
    var T = intro
      ? { strangers: 380, collide: 2450, gather: 2720, tagIn: 3250, open: 4350, done: 4450, handoff: 5650, live: 6000 }
      : { strangers: -1, collide: -1, gather: -1, tagIn: -1, open: -1, done: -1, handoff: -1, live: 900 };
    var t = intro ? 0 : 0, last = 0, raf = 0, shake = 0, stopped = false, visible = true;
    var mouse = { x: -1e4, y: -1e4 };

    var stars = [];
    for (var i = 0; i < 140; i++) stars.push({ x: Math.random(), y: Math.random() * .42, r: rand(.6, 1.6), a: rand(.1, .45), tw: rand(0, 6.28), v: rand(.002, .008) });

    // ---- glow sprites ----
    function sprite(col, s) {
      var g = document.createElement('canvas'); g.width = g.height = s;
      var x = g.getContext('2d');
      var gr = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.12, hexA(col, 1));
      gr.addColorStop(.4, hexA(col, .28)); gr.addColorStop(1, hexA(col, 0));
      x.fillStyle = gr; x.fillRect(0, 0, s, s);
      return g;
    }
    var glow = [sprite(cfg.business, 128), sprite(cfg.pleasure, 128)];

    // ---- logo particles (intro) ----
    var parts = [], logo = null, cx, cy;
    function buildLogo() {
      var narrow = W < 640;
      var tw = Math.min(W * (narrow ? .8 : .5), 860);
      var th = tw * img.naturalHeight / img.naturalWidth;
      var ox = (W - tw) / 2, oy = H * .46 - th / 2;
      var off = document.createElement('canvas');
      off.width = Math.ceil(tw); off.height = Math.ceil(th);
      var o = off.getContext('2d');
      o.drawImage(img, 0, 0, tw, th);
      var d = o.getImageData(0, 0, off.width, off.height).data, w = off.width;
      var filled = 0;
      for (var y = 0; y < off.height; y += 2) for (var x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 128) filled++;
      filled *= 4;
      var N = narrow ? 1300 : 2500;
      var step = Math.max(2.4, Math.sqrt(filled / N));
      var pts = [], row = 0;
      for (var yy = step / 2; yy < off.height; yy += step, row++) {
        for (var xx = step / 2 + (row % 2 ? step / 2 : 0); xx < w; xx += step) {
          if (d[((yy | 0) * w + (xx | 0)) * 4 + 3] > 128) pts.push({ x: ox + xx, y: oy + yy, c: xx < tw * .5 ? 0 : 1 });
        }
      }
      return { pts: pts, step: step, ox: ox, oy: oy, tw: tw, th: th };
    }
    function initLogo() {
      logo = buildLogo();
      cx = W / 2; cy = logo.oy + logo.th / 2;
      parts = logo.pts.map(function (p) {
        return { x: cx, y: cy, vx: 0, vy: 0, tx: p.x, ty: p.y, c: p.c, r: logo.step * rand(.3, .4),
          delay: rand(0, 260), z: 1, zv: 0, a: 1, ph: Math.random() * 6.28, burst: false };
      });
      if (tag) tag.style.top = (logo.oy + logo.th + Math.max(26, logo.th * .22)) + 'px';
    }

    // ---- people: the dots that live over the city ----
    var people = [], meets = [], pops = [], nextMeet = 0;
    function homeSpot() {
      return { x: rand(.03, .97) * W, y: H * (.4 + .56 * Math.pow(Math.random(), .75)) };
    }
    function makePerson(c, x, y, a0) {
      var h = homeSpot();
      return { x: x == null ? h.x : x, y: y == null ? h.y : y, vx: 0, vy: 0, hx: h.x, hy: h.y, c: c,
        pr: rand(1.3, 2.7) * Math.max(.85, S), ph: rand(0, 6.28), w1: rand(.00025, .0007), w2: rand(.0002, .0006),
        a: a0 == null ? 1 : a0, busy: null, born: t };
    }
    var NP = W < 640 ? 64 : 118;

    function avoidRects() {
      var out = [], base = wrap.getBoundingClientRect();
      var els = (mounted ? hero : document).querySelectorAll(cfg.avoid);
      for (var k = 0; k < els.length; k++) {
        var r = els[k].getBoundingClientRect();
        if (!r.width) continue;
        out.push({ l: r.left - base.left - 24, t: r.top - base.top - 24, r: r.right - base.left + 24, b: r.bottom - base.top + 24 });
      }
      if (!out.length) out.push({ l: W * .2, t: H * .18, r: W * .8, b: H * .82 });
      return out;
    }
    function blocked(x, y, rects, below) {
      var kx = clamp(x, 130, W - 130), dy = below ? 84 : -84, dh = below ? 30 : -30;
      var pts = [[x, y], [kx - 125, y + dy], [kx + 125, y + dy], [kx, y + dy], [kx - 125, y + dh], [kx + 125, y + dh]];
      for (var k = 0; k < rects.length; k++) for (var q = 0; q < pts.length; q++) {
        var R = rects[k], p = pts[q];
        if (p[0] > R.l && p[0] < R.r && p[1] > R.t && p[1] < R.b) return true;
      }
      return x < 120 || x > W - 120 || y > H - 40;
    }
    function startMeet(a, b, mx, my, skipLead) {
      var below = my < 140;
      a.busy = b.busy = true;
      var m = { a: a, b: b, x: mx, y: my, t0: t - (skipLead ? 800 : 0), card: null, below: below, popped: false };
      meets.push(m);
    }
    function tryMeet() {
      if (meets.length >= 2) return;
      var rects = avoidRects();
      for (var tries = 0; tries < 40; tries++) {
        var a = people[(Math.random() * people.length) | 0], b = people[(Math.random() * people.length) | 0];
        if (!a || !b || a === b || a.busy || b.busy || a.c === b.c) continue;
        var d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 70 * S || d > 300 * Math.max(.8, S)) continue;
        var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        if (blocked(mx, my, rects, my < 140)) continue;
        var clash = meets.some(function (m) { return Math.hypot(m.x - mx, m.y - my) < 260; });
        if (clash) continue;
        startMeet(a, b, mx, my, false);
        return;
      }
    }
    function showCard(m) {
      var p = C.plans[planIx++ % C.plans.length];
      var el = document.createElement('div');
      el.className = 'bop-card k-' + p[3];
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<i></i><div><b>' + esc(p[0]) + '</b><span>' + esc(p[1]) + ' · ' + esc(p[2]) + '</span></div>';
      el.style.visibility = 'hidden';
      wrap.appendChild(el);
      // keep the card clear of the headline, button and logo: try above/below, nudge sideways, skip it if nothing fits
      var cw = el.offsetWidth, ch = el.offsetHeight, rects = avoidRects(), pad = 10, gap = 16;
      var order = m.below ? [true, false] : [false, true], shifts = [0, -.35, .35, -.7, .7], spot = null;
      for (var oi = 0; oi < order.length && !spot; oi++) {
        for (var si = 0; si < shifts.length && !spot; si++) {
          var dn = order[oi], cx = clamp(m.x + shifts[si] * cw, cw / 2 + pad, W - cw / 2 - pad);
          var top = dn ? m.y + gap : m.y - gap - ch, bx = { l: cx - cw / 2, t: top, r: cx + cw / 2, b: top + ch };
          if (bx.t < pad || bx.b > H - pad) continue;
          var hit = false;
          for (var k = 0; k < rects.length; k++) { var R = rects[k]; if (bx.l < R.r && bx.r > R.l && bx.t < R.b && bx.b > R.t) { hit = true; break; } }
          if (!hit) spot = { x: cx, below: dn };
        }
      }
      if (!spot) { el.remove(); return; }
      if (spot.below) el.classList.add('below');
      el.style.left = spot.x + 'px';
      el.style.top = m.y + 'px';
      el.style.visibility = '';
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('on'); }); });
      m.card = el;
    }

    // click the night to BoP two people
    function onHeroClick(e) {
      if (!mounted || still) return;
      if (e.target.closest && e.target.closest('a,button,input,textarea,select,label,[data-bop-avoid]')) return;
      var base = wrap.getBoundingClientRect(), x = e.clientX - base.left, y = e.clientY - base.top;
      var a = makePerson(0, x - 110 * Math.max(.8, S), y + 26, 0), b = makePerson(1, x + 110 * Math.max(.8, S), y - 26, 0);
      a.hx = a.x; a.hy = a.y; b.hx = b.x; b.hy = b.y;
      people.push(a, b);
      startMeet(a, b, x, y, true);
      // keep the crowd from growing forever
      while (people.length > NP + 24) {
        var k = people.findIndex(function (p) { return !p.busy; });
        if (k < 0) break; people.splice(k, 1);
      }
    }

    // ---- intro handlers ----
    function skip() { if (t < T.open - 10) { t = T.open - 10; if (tag) tag.classList.remove('on'); } }
    if (skipBtn) skipBtn.addEventListener('click', function (e) { e.stopPropagation(); skip(); });
    function onWrapClick() { if (!mounted) skip(); }
    wrap.addEventListener('click', onWrapClick);
    function onKey(e) { if (!mounted && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) skip(); }
    addEventListener('keydown', onKey);
    function onMove(e) { var b = wrap.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; }
    addEventListener('pointermove', onMove, { passive: true });
    if (hero) hero.addEventListener('click', onHeroClick);
    function onResize() {
      var oW = W, oH = H; size();
      if (oW && oH) people.forEach(function (p) { p.x *= W / oW; p.hx *= W / oW; p.y *= H / oH; p.hy *= H / oH; });
      if (intro && t < T.open && img.naturalWidth) { var old = parts; initLogo(); if (t > T.collide) parts.forEach(function (p, k) { var q = old[k % old.length]; p.x = q.x; p.y = q.y; p.burst = true; }); }
    }
    addEventListener('resize', onResize);

    // pause when the hero is off screen
    var io = null;
    if (hero && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (vid) { if (visible || !mounted) { var q = vid.play(); if (q && q.catch) q.catch(function () {}); } else vid.pause(); }
      });
      io.observe(hero);
    }

    // hold still while a dialog covers the hero (bop:hold / bop:release from the page).
    // A blur over a playing video and a moving canvas can make Chrome on Mac skip drawing the
    // dialog for a frame (a visible flash), and nobody sees the night under the dialog anyway.
    var held = false;
    function onHold() { held = true; if (vid) vid.pause(); }
    function onRelease() {
      held = false;
      if (vid && (visible || !mounted)) { var q = vid.play(); if (q && q.catch) q.catch(function () {}); }
    }
    document.addEventListener('bop:hold', onHold);
    document.addEventListener('bop:release', onRelease);

    var opened = false, revealed = false, collided = false, handed = false;
    var trail = [[], []];
    function strangerPos(u) {
      var R0 = Math.max(W * .54, H * .5);
      var r = R0 * Math.pow(1 - u, 1.55);
      var th = Math.PI + Math.PI * 2 * 1.4 * Math.pow(u, 2.1);
      var ex = Math.cos(th) * r, ey = Math.sin(th) * r * .58;
      return [[cx + ex, cy + ey], [cx - ex, cy - ey]];
    }
    function burst() {
      var sp = 15 * S;
      parts.forEach(function (p) {
        var a = Math.random() * Math.PI * 2, v = sp * Math.pow(Math.random(), .55) * rand(.4, 1.25);
        p.x = cx; p.y = cy; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v * .8; p.burst = true;
      });
    }
    function explode() {
      // some dots become the people of the city, the rest fly past the camera
      var pick = parts.slice().sort(function () { return Math.random() - .5; }).slice(0, NP);
      pick.forEach(function (p) {
        var person = makePerson(p.c, p.x, p.y, 1);
        var dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy) || 1;
        person.vx = dx / d * rand(4, 12) * S; person.vy = dy / d * rand(4, 12) * S;
        person.settle = 1; p.dead = true;
        people.push(person);
      });
      parts.forEach(function (p) {
        if (p.dead) return;
        var dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy) || 1, nx = dx / d, ny = dy / d;
        if (!p.burst) { var a = Math.random() * 6.283; nx = Math.cos(a); ny = Math.sin(a); p.burst = true; }
        var k = rand(9, 30) * S; p.vx += nx * k + rand(-1.5, 1.5); p.vy += ny * k + rand(-1.5, 1.5); p.zv = rand(.04, .09);
      });
      parts = parts.filter(function (p) { return !p.dead; });
    }

    function handoff() {
      handed = true;
      parts = [];
      if (tag) tag.remove();
      if (skipBtn) skipBtn.remove();
      removeEventListener('keydown', onKey);
      root.classList.remove('bop-lock', 'bop-intro', 'bop-cover');
      if (hero) {
        wrap.style.cssText = '';
        wrap.classList.remove('opening');
        hero.insertBefore(wrap, hero.firstChild);
        mounted = true;
        var oW = W, oH = H; size();
        if (oW !== W || oH !== H) people.forEach(function (p) { p.x *= W / oW; p.hx *= W / oW; p.y *= H / oH; p.hy *= H / oH; });
      } else {
        wrap.classList.add('fade');
        setTimeout(function () { api.stop(); }, 650);
      }
      markSeen();
      document.dispatchEvent(new CustomEvent('bop:entered', { detail: { city: city } }));
    }

    function frame(now) {
      if (stopped) return;
      raf = requestAnimationFrame(frame);
      if (!last) { last = now; wrap.style.background = ''; }
      var dt = Math.min(50, now - last); last = now;
      if (mounted && (!visible || held)) return;
      t += dt;
      var f = dt / 16.667;

      if (intro) {
        if (!collided && t >= T.collide) { collided = true; burst(); shake = 1; }
        if (tag && t >= T.tagIn && t < T.open && !tag.classList.contains('on')) tag.classList.add('on');
        if (!opened && t >= T.open) { opened = true; explode(); wrap.classList.add('opening'); if (tag) tag.classList.remove('on'); }
        if (!revealed && t >= T.done) { revealed = true; reveal(); loc.classList.add('on'); }
        if (!handed && t >= T.handoff) handoff();
      }
      var live = !intro || t >= T.open;
      var mix = intro ? clamp((t - T.open) / 1100, 0, 1) : 1;   // intro grade → hero grade

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);

      // ---- city plate ----
      ctx.fillStyle = cfg.ink; ctx.fillRect(0, 0, W, H);
      var plateA = easeOut(clamp(t / 1100, 0, 1));
      var zoom = intro ? 1.02 + .07 * clamp(t / T.handoff, 0, 1) : 1.06;
      if (intro && handed) zoom = 1.09;
      if (vid && vid.readyState >= 2) drawCover(vid, vid.videoWidth, vid.videoHeight, zoom, plateA);
      else if (poster && poster.complete && poster.naturalWidth) drawCover(poster, poster.naturalWidth, poster.naturalHeight, zoom, plateA);

      // ---- grade overlays ----
      if (mix < 1) {
        ctx.globalAlpha = 1 - mix;
        var sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, hexA(cfg.ink, .78)); sky.addColorStop(.42, hexA(cfg.ink, .25)); sky.addColorStop(1, hexA(cfg.ink, .35));
        ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
        var dim = t > T.collide ? .32 * clamp((t - T.collide) / 500, 0, 1) : 0;
        if (dim) { ctx.fillStyle = hexA(cfg.ink, dim); ctx.fillRect(0, 0, W, H); }
        ctx.globalAlpha = 1;
      }
      if (mix > 0) {
        ctx.globalAlpha = mix;
        var hs = ctx.createLinearGradient(0, 0, 0, H);
        hs.addColorStop(0, hexA(cfg.ink, .62)); hs.addColorStop(.28, hexA(cfg.ink, .18)); hs.addColorStop(.62, hexA(cfg.ink, .1));
        hs.addColorStop(.88, hexA(cfg.ink, .6)); hs.addColorStop(1, hexA(cfg.ink, 1));
        ctx.fillStyle = hs; ctx.fillRect(0, 0, W, H);
        var cr = ctx.createRadialGradient(W / 2, H * .46, 0, W / 2, H * .46, Math.max(W * .42, H * .42));
        cr.addColorStop(0, hexA(cfg.ink, .5)); cr.addColorStop(1, hexA(cfg.ink, 0));
        ctx.fillStyle = cr; ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
      }
      var vg = ctx.createRadialGradient(W / 2, H * .5, Math.min(W, H) * .35, W / 2, H * .5, Math.hypot(W, H) * .62);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

      // stars in the sky
      var starA = clamp(t / 500, 0, 1) * (1 - .5 * mix);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        if (!still) { s.tw += s.v * f * 6; s.x += s.v * .015 * f; if (s.x > 1) s.x -= 1; }
        ctx.fillStyle = 'rgba(255,255,255,' + (s.a * (.6 + .4 * Math.sin(s.tw)) * starA) + ')';
        ctx.fillRect(s.x * W, s.y * H, s.r, s.r);
      }

      // ---- intro: the two strangers ----
      if (intro && t >= T.strangers && t < T.collide + 60) {
        var u = clamp((t - T.strangers) / (T.collide - T.strangers), 0, 1);
        var pos = strangerPos(u);
        ctx.globalCompositeOperation = 'lighter';
        ctx.setLineDash([2, 7]);
        ctx.strokeStyle = 'rgba(255,255,255,' + (.28 * Math.pow(u, 1.5)) + ')';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(pos[0][0], pos[0][1]); ctx.lineTo(pos[1][0], pos[1][1]); ctx.stroke();
        ctx.setLineDash([]);
        for (var k = 0; k < 2; k++) {
          var tr = trail[k]; tr.push(pos[k]); if (tr.length > 26) tr.shift();
          var colk = k ? cfg.pleasure : cfg.business;
          for (var j = 1; j < tr.length; j++) {
            ctx.strokeStyle = hexA(colk, (j / tr.length) * .55);
            ctx.lineWidth = (j / tr.length) * 4.5 * Math.max(.7, S);
            ctx.beginPath(); ctx.moveTo(tr[j - 1][0], tr[j - 1][1]); ctx.lineTo(tr[j][0], tr[j][1]); ctx.stroke();
          }
          var gs = (70 + 90 * Math.pow(u, 4)) * Math.max(.7, S);
          ctx.drawImage(glow[k], pos[k][0] - gs / 2, pos[k][1] - gs / 2, gs, gs);
        }
        ctx.globalCompositeOperation = 'source-over';
        var la = clamp((u - .06) / .12, 0, 1) * (1 - clamp((u - .42) / .14, 0, 1));
        if (la > 0 && labels) {
          ctx.font = '500 ' + Math.round(13 * Math.max(.85, Math.min(1.15, S))) + 'px ' + FONT;
          ctx.textAlign = 'center';
          for (var lb = 0; lb < 2; lb++) {
            var px = pos[lb][0], py = pos[lb][1];
            var onScreen = clamp(Math.min(px, W - px, py, H - py) / 60, 0, 1);
            if (onScreen <= 0) continue;
            ctx.fillStyle = 'rgba(255,255,255,' + (.7 * la * onScreen) + ')';
            ctx.fillText(labels[lb], clamp(px, 90, W - 90), lb ? py - 24 : py + 34);
          }
        }
      }

      // ---- intro: collision flash + shockwave ----
      if (intro && t >= T.collide && t < T.collide + 900) {
        var e = (t - T.collide) / 900;
        ctx.globalCompositeOperation = 'lighter';
        var fa = Math.max(0, 1 - e * 3.2);
        if (fa > 0) {
          var fr = Math.min(W, H) * (.25 + e * 1.2);
          var fg = ctx.createRadialGradient(cx, cy, 0, cx, cy, fr);
          fg.addColorStop(0, 'rgba(255,255,255,' + fa + ')'); fg.addColorStop(.35, 'rgba(255,240,250,' + fa * .35 + ')'); fg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H);
        }
        for (var q = 0; q < 2; q++) {
          var ee = clamp(e - q * .12, 0, 1);
          ctx.strokeStyle = q ? hexA(cfg.pleasure, (1 - ee) * .55) : hexA(cfg.business, (1 - ee) * .7);
          ctx.lineWidth = (1 - ee) * 6 + .5;
          ctx.beginPath(); ctx.arc(cx, cy, easeOut(ee) * Math.hypot(W, H) * .55, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.globalCompositeOperation = 'source-over';
      }

      // ---- intro: logo particles ----
      if (intro && t >= T.collide && parts.length) {
        var gatherOn = t >= T.gather && !opened;
        var holdShimmer = t > T.gather + 900;
        ctx.globalCompositeOperation = 'lighter';
        var buckets = [[], []];
        for (var n = 0; n < parts.length; n++) {
          var p = parts[n];
          if (gatherOn) {
            var ramp = clamp((t - T.gather - p.delay) / 320, 0, 1);
            if (ramp > 0) {
              var txx = p.tx, tyy = p.ty;
              if (holdShimmer) { txx += Math.sin(t * .0021 + p.ph) * .5; tyy += Math.cos(t * .0018 + p.ph) * .5; }
              var k2 = .055 * ramp;
              p.vx += (txx - p.x) * k2 * f; p.vy += (tyy - p.y) * k2 * f;
              var dmp = Math.pow(lerp(.93, .8, ramp), f); p.vx *= dmp; p.vy *= dmp;
              var mx = p.x - mouse.x, my = p.y - mouse.y, md = mx * mx + my * my;
              if (md < 8100) { var mdd = Math.sqrt(md) || 1, push = (90 - mdd) / 90 * 2.4 * f; p.vx += mx / mdd * push; p.vy += my / mdd * push; }
            } else { var d0 = Math.pow(.93, f); p.vx *= d0; p.vy *= d0; }
          } else if (!opened) {
            var d1 = Math.pow(.925, f); p.vx *= d1; p.vy *= d1;
          } else {
            var d2 = Math.pow(.985, f); p.vx *= d2; p.vy *= d2;
            p.z += p.zv * f; p.a = clamp(1 - (p.z - 1) / 3.2, 0, 1);
          }
          p.x += p.vx * f; p.y += p.vy * f;
          if (p.a <= .02) continue;
          buckets[p.c].push(p);
        }
        for (var c = 0; c < 2; c++) {
          var arr = buckets[c], baseCol = c ? cfg.pleasure : cfg.business;
          if (!opened) {
            ctx.fillStyle = baseCol; ctx.beginPath();
            for (var m = 0; m < arr.length; m++) { var pp2 = arr[m]; ctx.moveTo(pp2.x + pp2.r, pp2.y); ctx.arc(pp2.x, pp2.y, pp2.r, 0, 6.2832); }
            ctx.fill();
          } else {
            for (var lv = 1; lv <= 5; lv++) {
              var lo = (lv - 1) / 5, hi = lv / 5;
              ctx.globalAlpha = hi; ctx.fillStyle = baseCol; ctx.beginPath();
              for (var m2 = 0; m2 < arr.length; m2++) {
                var p2 = arr[m2];
                if (p2.a > lo && p2.a <= hi) { var rr = p2.r * p2.z; ctx.moveTo(p2.x + rr, p2.y); ctx.arc(p2.x, p2.y, rr, 0, 6.2832); }
              }
              ctx.fill();
            }
            ctx.globalAlpha = 1;
          }
        }
        ctx.globalCompositeOperation = 'source-over';
        if (opened) parts = parts.filter(function (p) { return p.a > .02; });
      }

      // ---- live: people, meetings, pops ----
      if (live) {
        if (!people.length) for (var a0 = 0; a0 < NP; a0++) people.push(makePerson(a0 % 2, null, null, 0));
        if (!still && t > T.live && t >= nextMeet) { tryMeet(); nextMeet = t + cfg.meetEvery * rand(.75, 1.25); }

        // meetings drive goals
        for (var mi = meets.length - 1; mi >= 0; mi--) {
          var M = meets[mi], el = t - M.t0;
          M.a.goal = M.b.goal = null;
          if (el > 800 && el < 3900) {
            M.a.goal = [M.x - 3.5, M.y]; M.b.goal = [M.x + 3.5, M.y];
          }
          if (!M.popped && el > 1550) { M.popped = true; pops.push({ x: M.x, y: M.y, t0: t }); showCard(M); }
          if (el > 3900 && M.card && M.card.classList.contains('on')) M.card.classList.remove('on');
          if (el > 3900 && !M.split) {
            M.split = true;
            [M.a, M.b].forEach(function (pq) { var h = homeSpot(); pq.hx = h.x; pq.hy = h.y; });
          }
          if (el > 4700) {
            M.a.busy = M.b.busy = null; M.a.goal = M.b.goal = null;
            if (M.card) M.card.remove();
            meets.splice(mi, 1);
          }
        }

        ctx.globalCompositeOperation = 'lighter';
        // threads
        for (var ti = 0; ti < meets.length; ti++) {
          var Mt = meets[ti], et = t - Mt.t0;
          var ta = clamp(et / 500, 0, 1) * (1 - clamp((et - 1500) / 300, 0, 1));
          if (ta <= 0) continue;
          ctx.setLineDash([2, 6]);
          ctx.strokeStyle = 'rgba(255,255,255,' + (.5 * ta) + ')'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(Mt.a.x, Mt.a.y); ctx.lineTo(Mt.b.x, Mt.b.y); ctx.stroke();
          ctx.setLineDash([]);
        }
        var A = still ? 0 : 7 * Math.max(.8, S);
        var settleK = intro ? clamp((t - T.open) / 900, .15, 1) : 1;
        for (var pi = 0; pi < people.length; pi++) {
          var P = people[pi];
          if (!still) {
            var gx, gy;
            if (P.goal) { gx = P.goal[0]; gy = P.goal[1]; }
            else { gx = P.hx + Math.sin(t * P.w1 + P.ph) * A; gy = P.hy + Math.cos(t * P.w2 + P.ph) * A * .6; }
            var kk = (P.goal ? .03 : .012) * settleK;
            P.vx += (gx - P.x) * kk * f; P.vy += (gy - P.y) * kk * f;
            var dp = Math.pow(P.goal ? .86 : .9, f); P.vx *= dp; P.vy *= dp;
            var qx = P.x - mouse.x, qy = P.y - mouse.y, qd = qx * qx + qy * qy;
            if (mounted && qd < 12100 && !P.goal) { var qdd = Math.sqrt(qd) || 1, pu = (110 - qdd) / 110 * .9 * f; P.vx += qx / qdd * pu; P.vy += qy / qdd * pu; }
            P.x += P.vx * f; P.y += P.vy * f;
          }
          P.a = Math.min(1, P.a + .02 * f);
          var tw2 = still ? 1 : .7 + .3 * Math.sin(t * .002 + P.ph * 3);
          var gsz = P.pr * (P.busy ? 16 : 8);
          ctx.globalAlpha = P.a * tw2 * (P.busy ? .95 : .62);
          ctx.drawImage(glow[P.c], P.x - gsz / 2, P.y - gsz / 2, gsz, gsz);
        }
        // crisp cores so people read apart from the city lights
        ctx.globalCompositeOperation = 'source-over';
        for (var cc = 0; cc < 2; cc++) {
          ctx.fillStyle = cc ? cfg.pleasure : cfg.business; ctx.beginPath();
          for (var pj = 0; pj < people.length; pj++) {
            var Pc = people[pj]; if (Pc.c !== cc || Pc.a < .1) continue;
            var cr2 = Pc.pr * (Pc.busy ? .85 : .62);
            ctx.moveTo(Pc.x + cr2, Pc.y); ctx.arc(Pc.x, Pc.y, cr2, 0, 6.283);
          }
          ctx.globalAlpha = .9; ctx.fill(); ctx.globalAlpha = 1;
        }
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 1;
        // pops
        for (var po = pops.length - 1; po >= 0; po--) {
          var Pp = pops[po], pe = (t - Pp.t0) / 750;
          if (pe >= 1) { pops.splice(po, 1); continue; }
          for (var rq = 0; rq < 2; rq++) {
            var pe2 = clamp(pe - rq * .12, 0, 1);
            ctx.strokeStyle = hexA(rq ? cfg.pleasure : cfg.business, (1 - pe2) * .9);
            ctx.lineWidth = 2 * (1 - pe2) + .4;
            ctx.beginPath(); ctx.arc(Pp.x, Pp.y, easeOut(pe2) * 38 * Math.max(.85, S), 0, 6.283); ctx.stroke();
          }
          var fl = (1 - pe) * 90 * Math.max(.85, S);
          ctx.globalAlpha = (1 - pe) * .8;
          ctx.drawImage(glow[0], Pp.x - fl / 2 - 3, Pp.y - fl / 2, fl, fl);
          ctx.drawImage(glow[1], Pp.x - fl / 2 + 3, Pp.y - fl / 2, fl, fl);
          ctx.globalAlpha = 1;
        }
        ctx.globalCompositeOperation = 'source-over';
      }

      if (shake > 0) {
        shake = Math.max(0, shake - dt / 380);
        var amp = 11 * shake * shake * Math.max(.6, S);
        wrap.style.transform = 'translate(' + rand(-amp, amp).toFixed(1) + 'px,' + rand(-amp, amp).toFixed(1) + 'px)';
        if (shake === 0) wrap.style.transform = '';
      }
    }

    var api = {
      stop: function () {
        stopped = true; cancelAnimationFrame(raf); clearInterval(clock);
        removeEventListener('keydown', onKey); removeEventListener('resize', onResize); removeEventListener('pointermove', onMove);
        if (hero) hero.removeEventListener('click', onHeroClick);
        if (io) io.disconnect();
        document.removeEventListener('bop:hold', onHold); document.removeEventListener('bop:release', onRelease);
        if (vid) { vid.pause(); vid.removeAttribute('src'); vid.load(); vid.remove(); }
        wrap.remove();
        if (current === api) current = null;
      }
    };
    current = api;

    if (!intro) loc.classList.add('on');
    imgReady.then(function () {
      if (stopped) return;
      if (intro) {
        if (!img.naturalWidth) { t = T.open; }
        else initLogo();
      }
      raf = requestAnimationFrame(frame);
    });
  }

  function play() { start(!reduced); }
  function boot() {
    if (wantIntro) start(true);
    else if (document.querySelector(cfg.hero)) start(false);
  }

  boot();

  return {
    play: play,
    city: pickCity,
    stop: function () {
      if (current) current.stop();
      root.classList.remove('bop-intro', 'bop-cover', 'bop-lock', 'bop-done');
    }
  };
}
