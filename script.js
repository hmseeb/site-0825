/* Amayesing Floors — estimate form handling */
(function () {
  'use strict';

  var form = document.getElementById('estimate-form');
  var pageField = document.getElementById('page-field');
  var status = document.getElementById('form-status');
  var errorBox = document.getElementById('form-error');
  var yearEl = document.getElementById('year');

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  if (pageField) {
    pageField.value = window.location.href;
  }

  function showConfirmation() {
    if (!status) return;
    status.hidden = false;
    if (form) form.hidden = true;
    status.setAttribute('tabindex', '-1');
    status.focus({ preventScroll: true });
  }

  /* Plain (no-JS) submissions come back with ?submitted=1 */
  try {
    if (new URLSearchParams(window.location.search).get('submitted') === '1') {
      showConfirmation();
      var target = document.getElementById('estimate');
      if (target && !window.location.hash) {
        target.scrollIntoView({ block: 'start' });
      }
    }
  } catch (e) { /* older browsers fall back to the plain flow */ }

  if (!form) return;

  function fail(message) {
    if (!errorBox) return;
    errorBox.textContent = message;
    errorBox.hidden = false;
  }

  form.addEventListener('submit', function (event) {
    if (errorBox) {
      errorBox.hidden = true;
      errorBox.textContent = '';
    }

    var name = form.querySelector('#name');
    var phone = form.querySelector('#phone');
    var email = form.querySelector('#email');

    if (name && !name.value.trim()) {
      event.preventDefault();
      fail('Please add your name so we know who the message is from.');
      name.focus();
      return;
    }

    var hasPhone = phone && phone.value.trim().length > 0;
    var hasEmail = email && email.value.trim().length > 0;
    if (!hasPhone && !hasEmail) {
      event.preventDefault();
      fail('Please add a phone number or an email — one is enough.');
      (phone || email).focus();
      return;
    }
    if (hasEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      event.preventDefault();
      fail('That email address does not look right. Please check it.');
      email.focus();
      return;
    }

    if (!window.fetch || !window.FormData) {
      return; /* let the plain POST happen */
    }

    event.preventDefault();

    if (pageField) pageField.value = window.location.href;

    var button = form.querySelector('button[type="submit"]');
    var originalLabel = button ? button.textContent : '';
    if (button) {
      button.disabled = true;
      button.textContent = 'Sending…';
    }

    var payload = {};
    new FormData(form).forEach(function (value, key) {
      payload[key] = typeof value === 'string' ? value : '';
    });
    payload._page = window.location.href;

    fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (response) {
        return response.json().catch(function () { return { ok: response.ok }; });
      })
      .then(function (data) {
        if (data && data.ok) {
          showConfirmation();
        } else {
          throw new Error('submit failed');
        }
      })
      .catch(function () {
        if (button) {
          button.disabled = false;
          button.textContent = originalLabel;
        }
        fail('That did not go through. Please try again.');
      });
  });
})();
