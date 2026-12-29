(function () {
  'use strict';
  var S = window.Site, $ = function (id) { return document.getElementById(id); }, site = null, lang = 'en', timer = null, qty = {}, cat = '';
  try { lang = localStorage.getItem('site-lang') || ((navigator.language || '').slice(0, 2) === 'ar' ? 'ar' : 'en'); } catch (e) {}
  function el(t, txt, cls) { var e = document.createElement(t); if (txt != null) e.textContent = txt; if (cls) e.className = cls; return e; }
  function a(href, txt, cls) { var x = el('a', txt, cls); x.href = href; if (/^https/.test(href)) { x.target = '_blank'; x.rel = 'noopener noreferrer'; } return x; }
  function ctas(box, big) {
    box.textContent = ''; var t = S.T[lang];
    if (site.whatsapp && /^\d{8,15}$/.test(site.whatsapp)) box.appendChild(a('https://wa.me/' + site.whatsapp, '💬 ' + t.whatsapp, 'cta'));
    if (site.phone && /^\+?\d{6,15}$/.test(site.phone)) box.appendChild(a('tel:' + site.phone, '📞 ' + t.call, 'cta alt'));
    if (!big && site.map && /^https:\/\/[^\s"'<>]+$/.test(site.map)) box.appendChild(a(site.map, '📍 ' + t.map, 'cta alt'));
  }
  function badge() {
    var tz = site.timezone || 'UTC', st = S.status(site.hours || {}, tz, Date.now(), site.closures), t = S.T[lang], b = $('badge');
    if (st.open) { b.className = 'badge on'; b.textContent = t.open + ' · ' + t.closes + ' ' + st.until; }
    else { b.className = 'badge off'; b.textContent = (st.holiday ? t.holiday + (S.pick(st.holiday.note, lang) ? ' (' + S.pick(st.holiday.note, lang) + ')' : '') : t.closed) + (st.next ? ' · ' + t.opens + ' ' + (st.next.today ? t.today : st.next.tomorrow ? t.tomorrow : S.DN[lang][st.next.day]) + ' ' + st.next.at : ''); }
  }
  function today() { return S.nowIn(site.timezone || 'UTC', Date.now()).date; }
  function services() {
    var t = S.T[lang], P = function (v) { return S.pick(v, lang); }, tb = $('svc'); tb.textContent = '';
    S.findServices(site.services, $('q').value, cat, lang).forEach(function (x) { var sv = x.s, tr = el('tr'), td = el('td'); td.appendChild(el('span', P(sv.name))); if (sv.popular) td.appendChild(el('em', t.popular, 'pop')); if (P(sv.note)) td.appendChild(el('small', P(sv.note), 'snote')); tr.appendChild(td); tr.appendChild(el('td', sv.price != null ? (sv.from ? t.from + ' ' : '') + S.money(sv.price, site.currency || 'RO') : '', 'pr'));
      var q = el('td', null, 'qty'), mi = el('button', '−'), v = el('span', String(qty[x.i] || 0)), pl = el('button', '+'); mi.type = pl.type = 'button'; mi.setAttribute('aria-label', '−1 ' + P(sv.name)); pl.setAttribute('aria-label', '+1 ' + P(sv.name)); mi.onclick = function () { qty[x.i] = Math.max(0, (qty[x.i] || 0) - 1); services(); }; pl.onclick = function () { qty[x.i] = Math.min(99, (qty[x.i] || 0) + 1); services(); }; if (site.whatsapp) { q.appendChild(mi); q.appendChild(v); q.appendChild(pl); } tr.appendChild(q); tb.appendChild(tr); });
    var o = S.order(qty, site.services, site.currency || 'RO', lang); $('orderbar').hidden = !o.lines.length || !site.whatsapp; if (o.lines.length) { var pcs = Object.keys(qty).reduce(function (a, k) { return a + (qty[k] || 0); }, 0); $('obTxt').textContent = pcs + (lang === 'ar' ? ' قطعة' : pcs === 1 ? ' item' : ' items') + ' · ' + t.total + ': ' + S.money(o.total, site.currency || 'RO'); $('obGo').textContent = '💬 ' + t.order; $('obGo').href = 'https://wa.me/' + site.whatsapp + '?text=' + encodeURIComponent(o.text); }
  }
  function draw() {
    var t = S.T[lang], P = function (v) { return S.pick(v, lang); };
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; $('lang').textContent = lang === 'ar' ? 'English' : 'عربي';
    document.title = P(site.name) + ' · ' + P(site.tagline); var md = document.querySelector('meta[name=description]'); md.content = P(site.tagline);
    $('brand').textContent = P(site.name); $('name').textContent = P(site.name); $('tagline').textContent = P(site.tagline); $('aboutText').textContent = P(site.about);
    $('navS').textContent = $('hS').textContent = t.services; $('navH').textContent = $('hH').textContent = t.hours; $('navC').textContent = $('hC').textContent = t.contact;
    $('q').placeholder = t.search; var cs = S.categories(site.services, lang), cb = $('cats'); cb.textContent = ''; if (cs.indexOf(cat) < 0) cat = ''; if (cs.length > 1) [''].concat(cs).forEach(function (c) { var b = el('button', c || t.all); b.type = 'button'; b.setAttribute('aria-pressed', String(c === cat)); b.onclick = function () { cat = c; draw(); }; cb.appendChild(b); });
    services(); $('services').hidden = !(site.services || []).length;
    var of = site.offer; $('offer').hidden = !S.offerActive(of, today()); if (!$('offer').hidden) $('offer').textContent = '🎉 ' + P(of.text);
    $('hW').textContent = t.why; var fb = $('feats'); fb.textContent = ''; (site.features || []).forEach(function (f) { var d = el('div', null, 'feat'); d.appendChild(el('b', (f.icon ? f.icon + ' ' : '') + P(f.title))); if (P(f.text)) d.appendChild(el('p', P(f.text))); fb.appendChild(d); }); $('why').hidden = !(site.features || []).length;
    $('hG').textContent = t.gallery; var gb = $('gal'); gb.textContent = ''; (site.gallery || []).filter(function (g) { return /^https:\/\/[^\s"'<>]+$/.test(g.src || ''); }).forEach(function (g) { var im = el('img'); im.src = g.src; im.alt = P(g.alt); im.loading = 'lazy'; gb.appendChild(im); }); $('gallery').hidden = !gb.children.length;
    $('hF').textContent = $('navF').textContent = t.faq; var fq = $('faqs'); fq.textContent = ''; (site.faq || []).forEach(function (f) { var dt = el('details'), sm = el('summary', P(f.q)); dt.appendChild(sm); dt.appendChild(el('p', P(f.a))); fq.appendChild(dt); }); $('faq').hidden = $('navF').hidden = !(site.faq || []).length;
    document.body.style.setProperty('--acc', /^#[0-9a-f]{6}$/i.test(site.accent || '') ? site.accent : '');
    var ul = $('hrs'); ul.textContent = ''; var order = lang === 'ar' || ['RO', 'OMR', 'AED', 'SAR', 'QAR', 'KWD', 'BHD'].indexOf(site.currency) >= 0 ? [6, 0, 1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6, 0];
    var items = [0, 1, 2, 3, 4, 5, 6].map(function (i) { var li = el('li'); li.appendChild(el('span', S.DN[lang][i])); var rs = S.ranges((site.hours || {})[S.DAYS[i]]); li.appendChild(el('span', rs.length ? (site.hours[S.DAYS[i]]).replace(/-/g, ' – ') : t.closedDay)); return li; });
    order.forEach(function (i) { ul.appendChild(items[i]); });
    Array.prototype.forEach.call(ul.children, function (li, k) { li.dataset.day = order[k]; });
    $('addr').textContent = P(site.address); ctas($('heroCta'), true); ctas($('ctas'), false); badgeOrdered();
    var old = document.getElementById('ld'); if (old) old.remove(); var ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'ld'; ld.textContent = JSON.stringify(S.jsonld(site, location.href.split('#')[0])).replace(/</g, '\\u003c'); document.head.appendChild(ld);
    var old2 = document.getElementById('ldf'); if (old2) old2.remove(); if ((site.faq || []).length) { var lf = document.createElement('script'); lf.type = 'application/ld+json'; lf.id = 'ldf'; lf.textContent = JSON.stringify(S.faqLd(site)).replace(/</g, '\\u003c'); document.head.appendChild(lf); }
  }
  function badgeOrdered() { badge(); var day = S.nowIn(site.timezone || 'UTC', Date.now()).day; Array.prototype.forEach.call($('hrs').children, function (li) { li.className = +li.dataset.day === day ? 'today' : ''; }); }
  $('q').oninput = services;
  $('share').setAttribute('aria-label', 'Share'); $('share').onclick = function () { var url = location.href.replace(/#.*$/, ''); if (navigator.share) navigator.share({ title: document.title, url: url }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { $('share').textContent = '✓'; setTimeout(function () { $('share').textContent = '↗'; }, 1500); }); };
  function editMode() { var on = location.hash === '#edit'; $('ed').hidden = !on; if (on && site) $('json').value = JSON.stringify(site, null, 2); }
  $('json').oninput = function () { try { var d = JSON.parse($('json').value), errs = S.validate(d); site = d; $('err').hidden = !errs.length; $('err').textContent = errs.length ? 'Please fix: ' + errs.join(' ') : ''; draw(); } catch (e) { $('err').hidden = false; $('err').textContent = 'Not valid JSON yet: ' + e.message; } };
  $('dl').onclick = function () { var a2 = document.createElement('a'); a2.href = URL.createObjectURL(new Blob([JSON.stringify(site, null, 2) + '\n'], { type: 'application/json' })); a2.download = 'site.json'; document.body.appendChild(a2); a2.click(); a2.remove(); };
  window.addEventListener('hashchange', editMode);
  $('lang').onclick = function () { lang = lang === 'ar' ? 'en' : 'ar'; try { localStorage.setItem('site-lang', lang); } catch (e) {} draw(); };
  function start(d) { site = d; var errs = S.validate(d); if (errs.length) { $('err').hidden = false; $('err').textContent = 'Please fix site.json: ' + errs.join(' '); } draw(); editMode(); clearInterval(timer); timer = setInterval(badgeOrdered, 60000); }
  window.Site.start = start;
  if (window.SITE) return start(window.SITE);
  fetch('site.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(start).catch(function () { $('err').hidden = false; $('err').textContent = 'Could not load site.json. Check that it is valid JSON and that the page is opened through GitHub Pages or a web server.'; });
})();
