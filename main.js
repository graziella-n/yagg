(() => {
'use strict';
const C = window.INVITE, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── opening ── */
const opening = $('#opening'), btn = $('#openBtn');
history.scrollRestoration = 'manual'; scrollTo(0, 0);
document.body.classList.add('locked');
$('#invite').inert = true;
$('.top').decode?.().catch(() => {});
let opened = false;
function open() {
  if (opened) return; opened = true;
  opening.classList.add('open');
  playSound();
  const finish = () => {
    opening.classList.add('gone');
    document.body.classList.remove('locked');
    $('#invite').inert = false;
    startReveals();
    setTimeout(() => opening.remove(), 1300);
  };
  if (reduced) return finish();
  setTimeout(() => opening.classList.add('reveal-now'), 2500);
  setTimeout(finish, 3500);
}
btn.addEventListener('click', open);
$('.hint').style.pointerEvents = 'auto';
$('.hint').addEventListener('click', open);

/* ── sound ── */
const audio = $('#audio'), soundBtn = $('#sound');
let wanted = true;
const sync = () => { const on = !audio.paused; soundBtn.setAttribute('aria-pressed', on); soundBtn.setAttribute('aria-label', on ? 'إيقاف الصوت' : 'تشغيل الصوت'); };
function playSound() { soundBtn.hidden = false; audio.volume = .8; audio.play().then(sync, sync); }
soundBtn.addEventListener('click', () => { wanted = audio.paused; wanted ? audio.play().catch(() => {}) : audio.pause(); });
audio.addEventListener('play', sync); audio.addEventListener('pause', sync);
document.addEventListener('visibilitychange', () => { if (soundBtn.hidden) return; if (document.hidden) audio.pause(); else if (wanted) audio.play().catch(() => {}); });

/* ── scroll reveals: one after another, never all at once ── */
function startReveals() {
  const io = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).forEach(e => {
            e.target.classList.add('in'); io.unobserve(e.target);
    });
  }, { threshold: .01 });
  $$('.reveal, .write').forEach(el => io.observe(el));

  /* ── invitation: one line after another, top to bottom ── */
  const card = $('.plate-text');
  [...card.children].forEach((el, i) => el.style.setProperty('--i', i));
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { card.classList.add('in'); io.disconnect(); } }, { threshold: .05 }).observe(card);

  const plan = $('#program');
  $$('.pico', plan).forEach((svg, i) => $$('path', svg).forEach((p, n) => p.style.setProperty('--t', (i * .55 + n * .18).toFixed(2) + 's')));
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { plan.classList.add('in'); io.disconnect(); } }, { threshold: .4 }).observe(plan);

  // the hall is drawn line by line once the guest reaches it
  const art = $('.venue-art');
  $$('g', art).slice(0, 2).forEach(g => $$('path', g).forEach((p, i, all) => p.style.setProperty('--t', (i / all.length * 2.8).toFixed(2) + 's')));
  const draw = new IntersectionObserver(([e]) => { if (e.isIntersecting) { art.classList.add('in'); draw.disconnect(); } }, { threshold: .05 });
  draw.observe(art);
  $$('svg.draw').forEach(svg => {
    $$('g', svg).forEach(g => $$('path', g).forEach((p, i, all) => p.style.setProperty('--t', (i / all.length * 1.8).toFixed(2) + 's')));
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { svg.classList.add('in'); io.disconnect(); } }, { threshold: .05 });
    io.observe(svg);
  });
}

/* ── parallax ── */
if (!reduced) {
  const items = $$('[data-parallax]'); let queued = false;
  addEventListener('scroll', () => {
    if (queued) return; queued = true;
    requestAnimationFrame(() => {
      queued = false;
      items.forEach(el => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        el.style.translate = `0 ${((r.top + r.height / 2 - innerHeight / 2) * el.dataset.parallax).toFixed(1)}px`;
      });
    });
  }, { passive: true });
}

/* ── programme ── */
$$('#program li').forEach((li, i) => { const e = (C.program || [])[i]; if (!e) return li.remove(); $('b', li).textContent = e.title; $('span', li).textContent = e.time; });

/* ── venue ── */
$$('.maps').forEach(a => a.href = C.mapsUrl);
$('#venueName').textContent = C.venueName;


/* ── calendar (a ?date=YYYY-MM-DD query previews any date) ── */
const iso = new URLSearchParams(location.search).get('date') || C.date;
const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
const [y, mo, d] = m ? m.slice(1).map(Number) : [];
const check = m && new Date(Date.UTC(y, mo - 1, d));
const valid = check && check.getUTCMonth() === mo - 1 && check.getUTCDate() === d;
if (valid) {
  const fmt = (loc, o) => new Intl.DateTimeFormat(loc, { timeZone: 'UTC', ...o }).format(check);
  $('#calHead').textContent = fmt('en-GB', { month: 'long', year: 'numeric' });
  $('#closingDate').textContent = fmt('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const days = $('#calDays');
  const cell = (text, cls) => { const s = document.createElement('span'); s.textContent = text; if (cls) s.className = cls; days.append(s); };
  for (let i = new Date(Date.UTC(y, mo - 1, 1)).getUTCDay(); i > 0; i--) cell('');
  for (let n = 1, last = new Date(Date.UTC(y, mo, 0)).getUTCDate(); n <= last; n++) cell(n, n === d ? 'on' : '');

  const start = new Date(`${iso}T${C.time}:00${C.utcOffset}`);
  const end = new Date(+start + C.durationHours * 36e5);
  const stamp = t => t.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const title = 'حفل زفاف يقين و أحمد';
  const place = C.venueName.startsWith('[') ? C.mapsUrl : `${C.venueName} ${C.mapsUrl}`;
  $('#gcal').href = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${stamp(start)}/${stamp(end)}`, location: place });
  $('#ics').addEventListener('click', () => {
    const esc = s => s.replace(/[\\;,]/g, '\\$&');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Yaqeen & Ahmed//Invitation//AR', 'BEGIN:VEVENT', `UID:${stamp(start)}@yaqeen-ahmed`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`, `SUMMARY:${esc(title)}`, `LOCATION:${esc(place)}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'yaqeen-ahmed-wedding.ics';
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  $('#calActions').hidden = false;

  const box = $('#countdown');
  /* odometer: each digit is a column that rolls to its value */
  const roll = (el, text) => {
    if (el.getAttribute('aria-label') === text) return;
    el.setAttribute('aria-label', text);
    const u = el.closest('.unit'); u.classList.remove('tick'); void u.offsetWidth; u.classList.add('tick');
    while (el.children.length < text.length) {
      const s = document.createElement('span'); s.className = 'dig'; s.setAttribute('aria-hidden', 'true');
      s.innerHTML = '<i>' + [...'0123456789'].map(n => `<em>${n}</em>`).join('') + '</i>'; el.append(s);
    }
    while (el.children.length > text.length) el.lastChild.remove();
    [...el.children].forEach((s, i) => s.firstChild.style.transform = `translateY(${-1.1 * text[i]}em)`);
  };
  const tick = () => {
    const left = Math.floor((start - Date.now()) / 1000);
    box.hidden = left <= 0;
    if (left <= 0) return;
    const v = { d: Math.floor(left / 86400), h: Math.floor(left / 3600) % 24, m: Math.floor(left / 60) % 60, s: left % 60 };
    for (const k in v) {
      roll($(`[data-u="${k}"]`, box), String(v[k]).padStart(2, '0'));
      $(`[data-r="${k}"]`, box).style.strokeDashoffset = 100 - Math.min(v[k] / { d: 30, h: 24, m: 60, s: 60 }[k], 1) * 100;
      
    }
  };
  tick(); setInterval(tick, 1000);
}

/* ── RSVP ── */
const form = $('#rsvp'), status = $('#status'), send = $('.send', form), loadedAt = Date.now();
const el = form.elements;
function setError(input, msg) {
  const field = input.closest('.field');
  field.classList.toggle('bad', !!msg); $('.err', field).textContent = msg;
  field.querySelectorAll('input,textarea').forEach(i => i.setAttribute('aria-invalid', !!msg));
}
form.addEventListener('input', e => e.target.closest('.field') && setError(e.target, ''));

form.addEventListener('submit', async e => {
  e.preventDefault(); status.textContent = ''; $('#mailFallback').hidden = true;
  const name = el.guest_name.value.trim(), msg = el.message.value.trim();
  setError(el.guest_name, name.length < 2 ? 'الرجاء كتابة الاسم' : '');
  setError(el.message, msg ? '' : 'اكتبي ولو كلمة للعروس');
  const firstBad = $('.bad input, .bad textarea', form);
  if (firstBad) return firstBad.focus();

  // spam protection: hidden honeypot, minimum fill time, one message per minute per device
  let last = 0; try { last = +localStorage.getItem('rsvpAt') || 0; } catch {}
  if (el.hp_check.value) return;
  if (Date.now() - loadedAt < 4000 || Date.now() - last < 60000) { status.textContent = 'لحظة من فضلك، ثم أعيدي الإرسال.'; return; }

  const k = C.emailjs || {};
  const useEmailJs = k.serviceId && k.templateId && k.publicKey;
  if (!useEmailJs && !C.email) { status.textContent = 'خدمة الإرسال غير مفعّلة بعد، لم تُرسل رسالتك.'; return; }
  send.disabled = true; send.textContent = 'Sending…';
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 25000);
  try {
    const url = useEmailJs ? 'https://api.emailjs.com/api/v1.0/email/send' : `https://formsubmit.co/ajax/${C.email}`;
    const body = useEmailJs
      ? { service_id: k.serviceId, template_id: k.templateId, user_id: k.publicKey, template_params: { guest_name: name, message: msg } }
      : { _subject: `رسالة من ${name}`, _template: 'table', _captcha: 'false', 'الاسم': name, 'الرسالة': msg };
    const res = await fetch(url, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error(`send ${res.status}`);
    if (!useEmailJs) {
      // FormSubmit answers 200 even on failure; the reason is in "message"
      const data = await res.json();
      if (String(data.success) !== 'true') throw new Error(data.message || 'rejected');
    }
    try { localStorage.setItem('rsvpAt', Date.now()); } catch {}
    $('#thanks').textContent = `شكراً لكِ يا ${name}`;
    $('#thanksSub').textContent = 'وصلت رسالتك للعروس بكل حب.';
    form.hidden = true; $('#success').hidden = false; $('#success').focus();
  } catch (err) {
    console.error(err);
    const why = String(err.message);
    status.textContent =
      /activat/i.test(why) ? 'خدمة الرسائل لم تُفعَّل بعد، لم تصل رسالتك.' :
      location.protocol === 'file:' || /web server/i.test(why) ? 'الإرسال لا يعمل من ملف على الجهاز، افتحي رابط الموقع المنشور.' :
      !navigator.onLine || err.name === 'AbortError' || err instanceof TypeError ? 'تعذّر الاتصال. تحققي من الإنترنت وحاولي مرة أخرى.' :
      'تعذّر الإرسال، لم تصل رسالتك.';
    // second route: the guest's own mail app, with the message already written
    if (C.email) {
      const link = $('#mailFallback');
      link.href = `mailto:${C.email}?subject=${encodeURIComponent(`رسالة من ${name}`)}&body=${encodeURIComponent(`${msg}\n\n${name}`)}`;
      link.hidden = false;
    }
    send.disabled = false; send.textContent = 'Send Your Wishes';
  } finally { clearTimeout(timer); }
});
})();
