(function () {
  'use strict';
  var S = window.Site, $ = function (id) { return document.getElementById(id); }, site = null, lang = 'en', timer = null;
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
    var tz = site.timezone || 'UTC', st = S.status(site.hours || {}, tz, Date.now()), t = S.T[lang], b = $('badge');
    if (st.open) { b.className = 'badge on'; b.textContent = t.open + ' · ' + t.closes + ' ' + st.until; }
    else { b.className = 'badge off'; b.textContent = t.closed + (st.next ? ' · ' + t.opens + ' ' + (st.next.today ? t.today : S.DN[lang][st.next.day]) + ' ' + st.next.at : ''); }
  }
  function draw() {
    var t = S.T[lang], P = function (v) { return S.pick(v, lang); };
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'; $('lang').textContent = lang === 'ar' ? 'English' : 'عربي';
    document.title = P(site.name) + ' · ' + P(site.tagline); var md = document.querySelector('meta[name=description]'); md.content = P(site.tagline);
    $('brand').textContent = P(site.name); $('name').textContent = P(site.name); $('tagline').textContent = P(site.tagline); $('aboutText').textContent = P(site.about);
    $('navS').textContent = $('hS').textContent = t.services; $('navH').textContent = $('hH').textContent = t.hours; $('navC').textContent = $('hC').textContent = t.contact;
    var tb = $('svc'); tb.textContent = ''; (site.services || []).forEach(function (s) { var tr = el('tr'); tr.appendChild(el('td', P(s.name))); tr.appendChild(el('td', s.price != null ? S.money(s.price, site.currency || 'OMR') : '')); tb.appendChild(tr); });
    $('services').hidden = !(site.services || []).length;
    var ul = $('hrs'); ul.textContent = ''; var order = lang === 'ar' || ['OMR', 'AED', 'SAR', 'QAR', 'KWD', 'BHD'].indexOf(site.currency) >= 0 ? [6, 0, 1, 2, 3, 4, 5] : [1, 2, 3, 4, 5, 6, 0];
    var items = [0, 1, 2, 3, 4, 5, 6].map(function (i) { var li = el('li'); li.appendChild(el('span', S.DN[lang][i])); var rs = S.ranges((site.hours || {})[S.DAYS[i]]); li.appendChild(el('span', rs.length ? (site.hours[S.DAYS[i]]).replace(/-/g, ' – ') : t.closedDay)); return li; });
    order.forEach(function (i) { ul.appendChild(items[i]); });
    Array.prototype.forEach.call(ul.children, function (li, k) { li.dataset.day = order[k]; });
    $('addr').textContent = P(site.address); ctas($('heroCta'), true); ctas($('ctas'), false); badgeOrdered();
    var old = document.getElementById('ld'); if (old) old.remove(); var ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'ld'; ld.textContent = JSON.stringify(S.jsonld(site, location.href.split('#')[0])).replace(/</g, '\\u003c'); document.head.appendChild(ld);
  }
  function badgeOrdered() { badge(); var day = S.nowIn(site.timezone || 'UTC', Date.now()).day; Array.prototype.forEach.call($('hrs').children, function (li) { li.className = +li.dataset.day === day ? 'today' : ''; }); }
  $('lang').onclick = function () { lang = lang === 'ar' ? 'en' : 'ar'; try { localStorage.setItem('site-lang', lang); } catch (e) {} draw(); };
  function start(d) { site = d; var errs = S.validate(d); if (errs.length) { $('err').hidden = false; $('err').textContent = 'Please fix site.json: ' + errs.join(' '); } draw(); clearInterval(timer); timer = setInterval(badgeOrdered, 60000); }
  window.Site.start = start;
  if (window.SITE) return start(window.SITE);
  fetch('site.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(start).catch(function () { $('err').hidden = false; $('err').textContent = 'Could not load site.json. Check that it is valid JSON and that the page is opened through GitHub Pages or a web server.'; });
})();
