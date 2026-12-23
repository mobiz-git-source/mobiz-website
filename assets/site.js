/* Mobiz Technologies website, 2026-11 */
(function () {
  'use strict';
  // Website enquiries go to the ERP's CRM (POST, JSON). Change here if the address changes.
  var LEAD_URL = 'https://erp.mobiz.ae/website-lead';
  var WA = 'https://wa.me/971558973039';

  document.documentElement.classList.remove('no-js');

  // mobile menu
  var btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // reveal on scroll
  var els = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('in'); }); }

  // e-invoicing countdowns: <div class="count" data-to="2027-07-01">
  document.querySelectorAll('.count[data-to]').forEach(function (box) {
    var to = new Date(box.getAttribute('data-to') + 'T00:00:00+04:00');
    function tick() {
      var s = Math.max(0, Math.floor((to - new Date()) / 1000));
      var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
      box.innerHTML = '<div><b>' + d + '</b><small>days</small></div><div><b>' + h + '</b><small>hours</small></div><div><b>' + m + '</b><small>minutes</small></div>';
    }
    tick(); setInterval(tick, 30000);
  });

  // remember where the visitor came from (ads, campaigns), sent with the enquiry
  var utm = {};
  try {
    var q = new URLSearchParams(location.search);
    ['utm_source', 'utm_medium', 'utm_campaign', 'gclid'].forEach(function (k) { if (q.get(k)) utm[k] = q.get(k); });
    if (Object.keys(utm).length) sessionStorage.setItem('mz_utm', JSON.stringify(utm));
    else utm = JSON.parse(sessionStorage.getItem('mz_utm') || '{}');
    if (!sessionStorage.getItem('mz_ref')) sessionStorage.setItem('mz_ref', document.referrer || '');
  } catch (e) { /* private mode: fine without */ }

  // contact.html?interest=...: pre-select what the visitor clicked on
  try {
    var want = new URLSearchParams(location.search).get('interest');
    if (want) document.querySelectorAll('.lead-form select[name=interest]').forEach(function (s) {
      for (var i = 0; i < s.options.length; i++) if (s.options[i].text === want) s.selectedIndex = i;
    });
  } catch (e) {}

  // "Book a demo for X" links pre-select the product in the form
  document.querySelectorAll('[data-interest]').forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = document.querySelector('.lead-form select[name=interest]');
      if (sel) sel.value = a.getAttribute('data-interest');
    });
  });

  // enquiry forms
  document.querySelectorAll('form.lead-form').forEach(function (f) {
    var msg = f.querySelector('.msg'), sub = f.querySelector('button[type=submit]');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      msg.className = 'msg'; msg.textContent = '';
      if (!f.checkValidity()) { f.reportValidity(); return; }
      var data = {};
      new FormData(f).forEach(function (v, k) { data[k] = String(v).trim(); });
      data.page = location.pathname;
      data.utm = utm;
      try { data.referrer = sessionStorage.getItem('mz_ref') || document.referrer || ''; } catch (err) { data.referrer = document.referrer || ''; }
      var label = sub.innerHTML;
      sub.disabled = true; sub.textContent = 'Sending…';
      fetch(LEAD_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().catch(function () { return { success: false, message: 'Unexpected reply (' + r.status + ').' }; }); })
        .then(function (res) {
          if (!res || !res.success) throw new Error((res && res.message) || 'Could not send.');
          f.querySelector('.fields').style.display = 'none';
          f.querySelector('.done').style.display = 'block';
          if (window.gtag) window.gtag('event', 'generate_lead', { interest: data.interest || '' });
        })
        .catch(function (err) {
          sub.disabled = false; sub.innerHTML = label;
          msg.className = 'msg err';
          msg.innerHTML = 'Sorry, your message could not be sent (' + String(err.message).replace(/</g, '&lt;') + '). Please WhatsApp us on <a href="' + WA + '">+971 55 897 3039</a> or email <a href="mailto:info@mobiz.ae">info@mobiz.ae</a>.';
        });
    });
  });

  var y = document.getElementById('yr');
  if (y) y.textContent = new Date().getFullYear();
})();
