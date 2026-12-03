/* Daş Makine — vanilla JS (bağımlılık yok) */
(function () {
  'use strict';
  var WA = 'https://wa.me/905522084849';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var waLink = function (text) { return WA + '?text=' + encodeURIComponent(text); };

  /* Yıl */
  var yil = $('#yil'); if (yil) yil.textContent = new Date().getFullYear();

  /* WhatsApp hazır mesajlar */
  $$('.js-wa').forEach(function (a) { if (a.dataset.wa) a.href = waLink(a.dataset.wa); });

  /* Header gölgesi + mobil menü */
  var header = $('#header');
  var onScroll = function () { header.classList.toggle('is-stuck', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  var burger = $('#burger'), nav = $('#nav');
  var setMenu = function (open) {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
    if (open) nav.style.top = Math.max(0, header.getBoundingClientRect().bottom) + 'px';
    nav.classList.toggle('open', open);
    header.classList.toggle('menu-open', open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); burger.focus(); } });

  /* Aktif menü bağlantısı */
  var links = $$('.nav a[href^="#"]').filter(function (a) { return a.getAttribute('href').length > 1; });
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('href') === '#' + en.target.id ? 'true' : 'false'); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (a) { var t = document.getElementById(a.getAttribute('href').slice(1)); if (t) secObs.observe(t); });
  }

  /* Görünür olunca belirme */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  /* Sekme yardımcı: ok tuşlarıyla gezinme */
  function tablist(list, onSelect) {
    var tabs = $$('[role="tab"]', list);
    tabs.forEach(function (t, i) {
      t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1;
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight') n = (i + 1) % tabs.length;
        if (k === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        if (k === 'Home') n = 0; if (k === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); select(n); tabs[n].focus(); }
      });
    });
    function select(i) {
      tabs.forEach(function (t, j) { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; });
      onSelect(tabs[i]);
    }
  }

  /* Makine filtreleri */
  var mcards = $$('#mgrid .mcard');
  tablist($('#makineler .tabs'), function (tab) {
    var f = tab.dataset.filter;
    mcards.forEach(function (c) { c.hidden = !(f === 'all' || c.dataset.cat === f); if (!c.hidden) c.classList.add('in'); });
  });

  /* Yedek parça filtreleri (sekmeler JS ile oluşturulur) */
  var PCAT = [['all', 'Tümü'], ['helezon', 'Helezon, Rotor & Stator'], ['elektrik', 'Su & Elektrik'], ['basinc', 'Basınç & Debi'], ['hortum', 'Hortum & Tabanca'], ['mekanik', 'Mekanik & Kompresör'], ['alet', 'Uygulama Aletleri'], ['temizlik', 'Temizlik & Bakım']];
  var pcards = $$('#pgrid .pcard'), ptabs = $('#ptabs');
  PCAT.forEach(function (c, i) {
    var n = c[0] === 'all' ? pcards.length : pcards.filter(function (p) { return p.dataset.k === c[0]; }).length;
    var b = document.createElement('button');
    b.className = 'ptab'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(i === 0)); b.dataset.k = c[0];
    b.innerHTML = c[1].replace('&', '&amp;') + ' <span class="cnt">' + n + '</span>';
    ptabs.appendChild(b);
  });
  /* Mobilde "Tümü" sekmesinde ilk 8 parça; gerisi butonla açılır */
  var mq = matchMedia('(max-width:760px)'), LIMIT = 8, expanded = false, curK = 'all';
  var pmoreWrap = $('#pmoreWrap'), pmore = $('#pmore');
  function renderParts() {
    var shown = 0, limited = mq.matches && curK === 'all' && !expanded;
    pcards.forEach(function (p) {
      var match = curK === 'all' || p.dataset.k === curK;
      p.hidden = !match || (limited && shown >= LIMIT);
      if (match) shown++;
    });
    if (pmoreWrap) {
      pmoreWrap.hidden = !limited || pcards.length <= LIMIT;
      pmore.firstChild.nodeValue = 'Tüm parçaları göster (+' + (pcards.length - LIMIT) + ') ';
    }
  }
  if (pmore) pmore.addEventListener('click', function () {
    expanded = true; renderParts();
    var nxt = pcards[LIMIT]; if (nxt) { var a = $('a', nxt); if (a) a.focus({ preventScroll: true }); }
  });
  if (mq.addEventListener) mq.addEventListener('change', renderParts);
  tablist(ptabs, function (tab) { curK = tab.dataset.k; renderParts(); });
  renderParts();

  /* Makine detay modalı */
  var modal = $('#modal'), mImg = $('#modalImg'), mThumbs = $('#modalThumbs'), mBody = $('#modalBody'), mWa = $('#modalWa'), lastBtn = null, current = '';
  function showImg(src, alt, btn) {
    mImg.src = src; mImg.alt = alt;
    $$('button', mThumbs).forEach(function (b) { b.setAttribute('aria-current', String(b === btn)); });
  }
  $$('.js-detail').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var card = btn.closest('.mcard'), name = card.dataset.name, imgs = card.dataset.imgs.split(',');
      current = name; lastBtn = btn;
      mBody.innerHTML = ''; mBody.appendChild($('template.detail', card).content.cloneNode(true));
      var h = $('h3', mBody); if (h) h.id = 'modalTitle';
      mThumbs.innerHTML = '';
      imgs.forEach(function (k, i) {
        var src = '' + k + '.webp', alt = name + ' — görsel ' + (i + 1);
        var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', alt);
        b.innerHTML = '<img src="' + src + '" alt="" width="1000" height="800" loading="lazy">';
        b.addEventListener('click', function () { showImg(src, alt, b); });
        mThumbs.appendChild(b);
        if (i === 0) showImg(src, alt, b);
      });
      mThumbs.style.display = imgs.length > 1 ? '' : 'none';
      mWa.href = waLink('Merhaba, ' + name + ' için fiyat ve teknik bilgi almak istiyorum.');
      if (typeof modal.showModal === 'function') modal.showModal(); else modal.setAttribute('open', '');
      $('.modal__content', modal).scrollTop = 0;
    });
  });
  function closeModal() { if (modal.open) modal.close(); }
  modal.addEventListener('close', function () { if (lastBtn) lastBtn.focus(); });
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  $$('[data-close]', modal).forEach(function (el) {
    el.addEventListener('click', function () {
      if (el.id === 'modalQuote') preselect(current, 'Fiyat Teklifi');
      closeModal();
    });
  });

  /* Teklif formu ön seçim */
  var form = $('#teklif'), urun = $('#f-urun');
  function preselect(product, type) {
    if (product) $$('option', urun).forEach(function (o) { if (o.value === product || o.textContent === product) urun.value = o.textContent; });
    if (type) $$('input[name="tur"]', form).forEach(function (r) { r.checked = r.value === type; });
  }
  $$('[data-talep]').forEach(function (a) { a.addEventListener('click', function () { preselect(a.dataset.talep === 'Kiralama' ? 'Kiralama' : '', a.dataset.talep); }); });

  /* Form doğrulama + WhatsApp ile gönderim */
  function check(field) {
    var input = $('input,select,textarea', field); if (!input) return true;
    var ok = input.checkValidity();
    if (input.name === 'tel') ok = ok && input.value.replace(/\D/g, '').length >= 10;
    field.classList.toggle('is-invalid', !ok);
    input.setAttribute('aria-invalid', String(!ok));
    return ok;
  }
  $$('.field', form).forEach(function (f) {
    var input = $('input,select,textarea', f); if (!input || input.type === 'radio') return;
    var err = $('.err', f); if (err) { err.id = input.id + '-err'; input.setAttribute('aria-describedby', err.id); }
    input.addEventListener('blur', function () { if (input.value) check(f); });
    input.addEventListener('input', function () { if (f.classList.contains('is-invalid')) check(f); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = $$('.field', form).filter(function (f) { var i = $('input,select,textarea', f); return i && i.type !== 'radio' && !check(f); });
    if (bad.length) { $('input,select,textarea', bad[0]).focus(); return; }
    var v = function (n) { var el = form.elements[n]; return el ? (el.value || '').trim() : ''; };
    var lines = ['*Daş Makine — Teklif Talebi*', 'Ad Soyad: ' + v('ad'), 'Telefon: ' + v('tel')];
    if (v('eposta')) lines.push('E-posta: ' + v('eposta'));
    if (v('firma')) lines.push('Firma: ' + v('firma'));
    lines.push('Ürün: ' + v('urun'), 'Talep türü: ' + (($('input[name="tur"]:checked', form) || {}).value || ''));
    if (v('mesaj')) lines.push('Mesaj: ' + v('mesaj'));
    window.open(waLink(lines.join('\n')), '_blank', 'noopener');
    var ok = $('#formOk');
    ok.textContent = 'Talebiniz WhatsApp\'ta hazırlandı. Gönder tuşuna basmanız yeterli. Açılmadıysa 0552 208 48 49 numarasını arayabilirsiniz.';
    ok.classList.add('show');
  });

  /* Harita: yalnızca istek üzerine yüklenir */
  var mapBtn = $('#mapLoad');
  if (mapBtn) mapBtn.addEventListener('click', function () {
    var f = document.createElement('iframe');
    f.src = 'https://maps.google.com/maps?q=40.257061,28.9536646&z=16&output=embed';
    f.title = 'Daş Makine konumu — Google Haritalar';
    f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
    var m = $('#map'); m.innerHTML = ''; m.appendChild(f);
  });
})();
