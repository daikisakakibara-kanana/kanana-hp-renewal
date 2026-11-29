(function () {
  var cfg = window.KANANA_LP || {};
  window.dataLayer = window.dataLayer || [];

  function track(name) {
    window.dataLayer.push({ event: name });
  }

  // LINE ボタン
  document.querySelectorAll('.js-line').forEach(function (a) {
    if (cfg.lineUrl) {
      a.href = cfg.lineUrl;
      a.target = '_blank';
      a.rel = 'noopener';
    } else {
      a.href = '#contact';
    }
  });

  // 電話ボタン
  document.querySelectorAll('.js-tel').forEach(function (a) {
    if (cfg.tel) {
      a.href = 'tel:' + cfg.tel.replace(/[^0-9+]/g, '');
      var t = a.querySelector('.js-tel-text');
      if (t) t.textContent = '電話する ' + cfg.tel;
    } else {
      a.hidden = true;
    }
  });
  if (!cfg.tel) document.body.classList.add('no-tel');

  // クリック計測(GTMのカスタムイベントで拾う: line_click / tel_click / demo_click)
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-gtm]');
    if (el) track(el.getAttribute('data-gtm'));
  });

  // フォーム送信
  var form = document.getElementById('contact-form');
  if (!form) return;
  var err = form.querySelector('.form-error');
  var btn = form.querySelector('button[type=submit]');

  function showError(msg) {
    err.textContent = msg;
    err.hidden = false;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.hidden = true;

    var missing = [];
    form.querySelectorAll('[required]').forEach(function (input) {
      var ok = input.value.trim() !== '';
      input.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok) missing.push(form.querySelector('label[for="' + input.id + '"]').firstChild.textContent);
    });
    if (missing.length) {
      showError(missing.join('、') + 'を入力してください。');
      form.querySelector('[aria-invalid="true"]').focus();
      return;
    }

    if (!cfg.formEndpoint) {
      showError('送信先が未設定です。assets/config.js の formEndpoint を設定してください。');
      return;
    }

    btn.disabled = true;
    btn.textContent = '送信しています…';

    fetch(cfg.formEndpoint, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    }).then(function (res) {
      if (!res.ok) throw new Error(res.status);
      window.location.href = './thanks/';
    }).catch(function () {
      btn.disabled = false;
      btn.textContent = 'この内容で送信する';
      showError('送信できませんでした。通信環境を確認してもう一度お試しいただくか、LINEからご連絡ください。');
    });
  });
})();
