/* ═══════════════════════════════════════════
   ClearPath Health — GTM DataLayer Tracking
   ═══════════════════════════════════════════ */

(function () {
  window.dataLayer = window.dataLayer || [];

  /* ── 1. Page View ─────────────────────── */
  dataLayer.push({
    event:      'page_view',
    page_path:  window.location.pathname,
    page_title: document.title
  });

  /* ── 2. Nav Clicks ────────────────────── */
  document.querySelectorAll('[data-nav-link]').forEach(function (el) {
    el.addEventListener('click', function () {
      dataLayer.push({
        event:     'nav_click',
        link_text: el.textContent.trim(),
        page_path: window.location.pathname
      });
    });
  });

  /* ── 3. CTA Button Clicks ─────────────── */
  document.querySelectorAll('[data-cta]').forEach(function (el) {
    el.addEventListener('click', function () {
      dataLayer.push({
        event:       'cta_click',
        button_text: el.textContent.trim(),
        page_path:   window.location.pathname,
        page_title:  document.title
      });
    });
  });

  /* ── 4. Contact Form Submit ───────────── */
  var form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var specialtyEl = document.getElementById('specialty');
      var specialty   = specialtyEl ? specialtyEl.value : '';

      dataLayer.push({
        event:             'form_submit',
        form_name:         'contact_form',
        specialty_selected: specialty,
        page_path:         window.location.pathname
      });

      /* Show success state */
      form.innerHTML =
        '<div class="form-success">' +
          '<div class="form-success__icon">✓</div>' +
          '<h3>Message Received</h3>' +
          '<p>Thank you for reaching out. A member of the ClearPath team will contact you within one business day.</p>' +
        '</div>';
    });
  }
})();
