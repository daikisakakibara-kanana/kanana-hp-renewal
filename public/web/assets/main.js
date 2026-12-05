// ホームページ制作LP（/web/）
// フォームの送信先は本体サイトと同じ Formspree。件名と type で LP 経由とわかるようにしている。
document.documentElement.classList.add('js');

// スクロールで少しずつ表示（動きを減らす設定のときは何もしない）
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const targets = document.querySelectorAll('.sec__title, .then__col, .bars__group, .cmp, .reason, .work, .price, .flow li, .faq');
if (!reduce && 'IntersectionObserver' in window) {
  targets.forEach(el => el.classList.add('reveal'));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px' });
  targets.forEach(el => io.observe(el));
}

// 画面下の「無料で相談する」：ヒーローとフォームが見えているあいだは隠す
const cta = document.querySelector('.float-cta');
const hero = document.querySelector('.hero');
const contact = document.getElementById('contact');
if (cta && 'IntersectionObserver' in window) {
  const seen = new Set();
  const io2 = new IntersectionObserver(entries => {
    entries.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
    cta.classList.toggle('is-show', seen.size === 0);
  });
  io2.observe(hero); io2.observe(contact);
}

const form = document.getElementById('contact-form');
if (form) {
  const err = document.getElementById('form-error');
  const status = document.getElementById('form-status');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    err.hidden = true; status.hidden = true;
    const missing = [...form.querySelectorAll('[required]')].filter(el => el.type === 'checkbox' ? !el.checked : !el.value.trim());
    form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    if (missing.length) {
      missing.forEach(el => el.setAttribute('aria-invalid', 'true'));
      err.textContent = '必須の項目を入力してください。';
      err.hidden = false; missing[0].focus();
      return;
    }
    const email = form.querySelector('[type="email"]');
    if (!email.checkValidity()) {
      email.setAttribute('aria-invalid', 'true');
      err.textContent = 'メールアドレスの形式を確認してください。';
      err.hidden = false; email.focus();
      return;
    }
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      const res = await fetch(form.dataset.endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = 'ご相談ありがとうございます。内容を受け付けました。ご返信まで3営業日ほどお待ちください。';
      status.hidden = false;
    } catch {
      err.textContent = '送信できませんでした。時間をおいて、もう一度お試しください。';
      err.hidden = false;
    } finally {
      btn.disabled = false;
    }
  });
}
