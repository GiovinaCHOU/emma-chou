{
const SITE = window.SITE;
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const src = (p) => `img/${encodeURIComponent(p)}.jpg`;
const okLink = (u) => /^https:\/\/[^\s"'<>]+$/.test(u || '');
const all = SITE.works.filter((w) => w.pics?.length).map((w, i) => ({ id: 'w' + i, ...w }));
const cats = SITE.cats.map(([id, name]) => ({ id, name })), catName = (id) => cats.find((c) => c.id === id)?.name || '';
let cat = '', sub = '', open = '';

const line = '1px solid #111413';
const pos = ['top', 'center', 'left top'];
const thumb = (w) => (w.pics.length
  ? `<span class="pic"><img src="${esc(src(w.pics[0]))}" alt="" style="object-fit:${w.fit === 1 ? 'contain' : 'cover'};object-position:${pos[w.fit] || 'top'}"></span>`
  : '<span class="pic none">還沒有圖片</span>');
const detail = (w) => `<div class="detail">
  <div class="dhead"><div><div class="dname">${esc(w.name)}</div><p>${esc(w.text)}</p>
  ${okLink(w.link) ? `<a class="dlink" href="${esc(w.link)}" target="_blank" rel="noopener noreferrer">${esc(w.linkT || '開啟連結')} ↗</a>` : ''}</div>
  <button type="button" data-open="${esc(w.id)}">關閉</button></div>
  <div class="dpics" data-g="${esc(w.id)}">${w.pics.map((p, i) => `<img class="zoom" tabindex="0" role="button" src="${esc(src(p))}" alt="${esc(w.name)} ${i + 1}">`).join('')}</div></div>`;
const tag = (w, i) => `<span class="ctag"><b>${'ABCD'[i % 4]}${Math.floor(i / 4) + 1}</b><span>${esc(cat ? "" : w.sub)}</span></span>`;
const cell = (w, i) => {
  const on = open === w.id;
  return `<button type="button" class="cell" data-open="${esc(w.id)}" data-k="c-${esc(w.id)}" aria-expanded="${on}"${on ? ' style="background:#fff"' : ''}>${tag(w, i)}${thumb(w)}<span class="cname">${esc(w.name)}</span><span class="ccat">${w.pics.length} 張圖</span></button>${on ? detail(w) : ''}`;
};

/* 同一列等高、左右切齊，照原比例縮放 */
const lay = () => {
  const box = document.querySelector('.dpics'); if (!box) return;
  const W = Math.floor(box.getBoundingClientRect().width) - 1, im = [...box.children], gap = W < 600 ? 8 : 12;
  const r = im.map((i) => (i.naturalWidth ? i.naturalWidth / i.naturalHeight : 1));
  const one = im.length <= 3 && r.reduce((a, b) => a + b, 0) < (W < 600 ? 2.4 : 9);
  const aim = one ? 0 : W < 600 ? W / 2 : Math.max(240, W / 4.05);
  const max = Math.min(innerHeight * 0.78, 680);
  let row = [], sum = 0, last = 0;
  const flush = (end) => {
    const fit = (W - gap * (row.length - 1)) / sum;
    const h = Math.min(max, end && last && fit > last ? last : end && !one ? Math.min(fit, aim) : fit); last = h;
    row.forEach((k) => { im[k].style.width = Math.floor(r[k] * h * 10) / 10 - 0.1 + 'px'; im[k].style.height = Math.round(h * 10) / 10 + 'px'; });
    row = []; sum = 0;
  };
  r.forEach((v, k) => { row.push(k); sum += v; if (!one && (W - gap * (row.length - 1)) / sum <= aim) flush(k === r.length - 1); });
  if (row.length) flush(true);
};
document.addEventListener('load', (e) => { if (e.target.parentNode?.className === 'dpics') lay(); }, true);
new ResizeObserver(lay).observe($('ix'));


/* 全部：依分類分組；選了分類：依小標題分組，按鈕可以只看其中一組 */
const uniq = (a) => [...new Set(a)];
const draw = () => {
  $('tabs').innerHTML = [{ id: '', name: '全部' }, ...cats.filter((c) => all.some((w) => w.cat === c.id))].map((c) => `<button type="button" class="tab" data-cat="${esc(c.id)}" aria-pressed="${c.id === cat}">${esc(c.name)}</button>`).join('');
  const inCat = all.filter((w) => w.cat === cat), subs = uniq(inCat.map((w) => w.sub));
  $('subs').hidden = !cat || subs.length < 2;
  $('subs').innerHTML = cat ? ['', ...subs].map((s) => `<button type="button" class="chip" data-sub="${esc(s)}" aria-pressed="${s === sub}">${esc(s || '全部')}<span>${s ? inCat.filter((w) => w.sub === s).length : inCat.length}</span></button>`).join('') : '';
  const groups = cat ? subs.filter((s) => !sub || s === sub).map((s) => [s, inCat.filter((w) => w.sub === s)]) : cats.map((c) => [c.name, all.filter((w) => w.cat === c.id)]).filter((g) => g[1].length);
  $('ix').innerHTML = groups.map(([n, ws]) => `<section class="group"><h3 class="gname">${esc(n)}<span>${ws.length} 件</span></h3><div class="ix">${ws.map(cell).join('')}</div></section>`).join('');
};
$('feat').innerHTML = all.filter((w) => w.feat != null).sort((a, b) => a.feat - b.feat).map((w) => `<article class="case"><img class="zoom" tabindex="0" role="button" src="${esc(src(w.pics[0]))}" alt="${esc(w.name)}"><h3>${esc(w.name)}</h3><p>${esc(w.text)}</p><p>${w.gain ? `<b>${esc(w.gainT || '改善')}</b>${esc(w.gain)}` : ''}</p></article>`).join('');
$('svc').innerHTML = SITE.services.map((s) => `<div class="srow"><h3>${esc(s.name)}</h3><p>${esc(s.text)}</p><p class="price">${s.price.split('，').map((x) => `<span>${esc(x)}</span>`).join('')}</p>${s.list ? `<details class="fee"><summary>看計費明細</summary><div><div class="items">${s.list.map(([a, b, c]) => `<details class="it"><summary><span>${esc(a)}</span><b>${esc(b)}</b><i>詳細</i></summary><dl>${c.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></details>`).join('')}</div>${(s.notes || []).length ? `<ul>${s.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}</div></details>` : ''}</div>`).join('');
$('terms').innerHTML = (SITE.terms || []).length ? `<h3>每個案子都一樣的規則</h3><dl>${SITE.terms.map(([a, b, c]) => `<div><dt>${esc(a)}</dt><dd>${c.length ? `<details class="tm"><summary><span>${esc(b)}</span><i>詳細</i></summary><ul>${c.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></details>` : esc(b)}</dd></div>`).join('')}</dl>` : '';
$('t').innerHTML = [...SITE.services.map((s) => s.name), '還不確定'].map((n) => `<option>${esc(n)}</option>`).join('');

/* 訪客操作 */
$('tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (b) { cat = b.dataset.cat; open = ''; draw(); } });
$('ix').addEventListener('click', (e) => {
  const b = e.target.closest('[data-open]'); if (!b) return;
  const id = b.dataset.open; open = open === id ? '' : id; draw();
  const t = $('ix').querySelector(`.cell[data-open="${CSS.escape(id)}"]`); lay(); t.focus({ preventScroll: true }); t.scrollIntoView({ block: open ? 'start' : 'nearest' });
});
let set = [], at = 0;
const show = (i) => { at = (i + set.length) % set.length; $('big').src = set[at].src; $('big').alt = set[at].alt; $('box').classList.remove('full'); $('box').scrollTop = 0; $('cnt').textContent = `${at + 1}／${set.length}`; $('prev').hidden = $('next').hidden = $('cnt').hidden = set.length < 2; };
const zoom = (img) => { set = img.closest('.dpics') ? [...img.parentNode.children] : [img]; show(set.indexOf(img)); $('box').showModal(); };
document.addEventListener('click', (e) => { if (e.target.matches('.zoom')) zoom(e.target); });
document.addEventListener('keydown', (e) => { if (e.target.matches?.('.zoom') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); zoom(e.target); } });
$('shut').addEventListener('click', () => $('box').close());
$('prev').addEventListener('click', () => show(at - 1));
$('next').addEventListener('click', () => show(at + 1));
$('box').addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
$('box').addEventListener('click', (e) => { if (e.target === $('big')) $('box').classList.toggle('full'); else if (!e.target.closest('button')) $('box').close(); });
const links = [...document.querySelectorAll('#bar nav a')];
const mark = () => {
  const y = $('bar').offsetHeight + 40;
  const now = links.find((a) => { const r = document.querySelector(a.hash).getBoundingClientRect(); return r.top <= y && r.bottom > y; });
  links.forEach((a) => (a === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
};
addEventListener('scroll', mark, { passive: true });

$('tabs').addEventListener('click', () => { if (sub) { sub = ''; draw(); } });
$('subs').addEventListener('click', (e) => { const b = e.target.closest('[data-sub]'); if (!b) return; sub = b.dataset.sub; open = ''; draw(); $('subs').querySelector(`[data-sub="${CSS.escape(sub)}"]`)?.focus(); });
$('tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (b) $('tabs').querySelector(`[data-cat="${CSS.escape(b.dataset.cat)}"]`)?.focus(); });

/* 複製：舊瀏覽器用備用做法 */
const copy = async (text) => {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* 改用下面的做法 */ }
  const a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch { ok = false; } a.remove(); return ok;
};
const flash = async (b, text) => { const was = b.dataset.was || (b.dataset.was = b.textContent), ok = await copy(text); b.textContent = ok ? '已複製' : '沒有複製成功'; clearTimeout(b.tt); b.tt = setTimeout(() => { b.textContent = was; }, 2000); return ok; };

/* 小助手：固定問答集，全部在訪客的瀏覽器裡比對 */
let chat = [];
try { chat = JSON.parse(sessionStorage.getItem('chat') || '[]').filter((m) => m && typeof m.text === 'string'); } catch { chat = []; }
const fill = (t) => String(t).replaceAll('{價目}', SITE.services.map((s) => `${s.name}：${s.price}`).join('\n'));
const MISS = '這題我沒有把握。請按下面的「寫信給 Emma」，她會親自回覆你。';
/* 問答集比對：長的關鍵字先算（「短片封面」不會再算成別的），一次問好幾件事就分開回答，最多三題 */
const norm = (s) => String(s).toLowerCase().replace(/[\s？?。，,！!、／/]/g, '');
const WEAK = new Set(['社群', '圖文', 'ig', 'fb', '時間', '資料', '素材', '提供', '開始', '調整', '檔案', '格式', '網站', '表單', '件', 'line', '拍攝', '準備', '平面', '印刷', '上傳'].map(norm));
const lookup = (t) => {
  let x = norm(t); const same = SITE.faq.find((q) => norm(q.q) === x); if (same) return [same];
  const rows = SITE.faq.map((q) => ({ q, n: 0, at: Infinity, base: q.a.includes('{價目}') })), at = new Map();
  rows.forEach((r) => String(r.q.keys || '').split(/[\s、,，]+/).map(norm).filter(Boolean).forEach((k) => at.set(k, [...(at.get(k) || []), r])));
  for (const k of [...at.keys()].sort((a, b) => b.length - a.length)) {
    const i = x.indexOf(k); if (i < 0) continue;
    x = x.replaceAll(k, '\u0000'.repeat(k.length));
    at.get(k).forEach((r) => { r.n += k.length * (WEAK.has(k) ? 0.3 : 1); r.at = Math.min(r.at, i); });
  }
  const hit = rows.filter((r) => r.n > 0 && !r.base).sort((a, b) => b.n - a.n), sure = hit.filter((r) => r.n >= 2);
  const pick = sure.length ? sure.slice(0, 3).sort((a, b) => a.at - b.at) : hit.length ? hit.slice(0, 1) : rows.filter((r) => r.n > 0 && r.base);
  return pick.map((r) => r.q);
};
const bubble = (who, text) => { const d = document.createElement('div'); d.className = 'bub ' + who; d.textContent = text; $('log').append(d); $('log').scrollTop = $('log').scrollHeight; };
const drawBot = () => {
  $('quick').innerHTML = SITE.faq.filter((q) => q.quick && !chat.some((m) => m.text === q.q)).slice(0, 5).map((q) => `<button type="button" data-ask="${esc(q.q)}">${esc(q.q)}</button>`).join('');
  const n = chat.filter((m) => m.who === 'me').length; $('chatRow').hidden = !n; $('chatN').textContent = n; $('copyChat').disabled = !n;
  $('log').scrollTop = $('log').scrollHeight;
};
const openBot = (on) => {
  if (on === !$('bot').hidden) return;
  $('bot').hidden = !on; $('botBtn').setAttribute('aria-expanded', String(on)); document.body.classList.toggle('chatting', on);
  if (on) { $('log').textContent = ''; bubble('bot', SITE.hello); chat.forEach((m) => bubble(m.who, m.text)); drawBot(); if (innerWidth > 760) $('askI').focus(); }
};
const ask = (raw) => {
  const t = raw.trim().slice(0, 300); if (!t) return;
  const q = lookup(t), text = q.length ? q.map((r) => fill(r.a)).join('\n\n') : MISS;
  chat.push({ who: 'me', text: t, miss: !q.length || q.some((r) => r.ask) }, { who: 'bot', text }); chat = chat.slice(-60); bubble('me', t); bubble('bot', text);
  try { sessionStorage.setItem('chat', JSON.stringify(chat)); } catch { /* 無痕模式 */ }
  drawBot();
};
/* 附給 Emma 的整理：小助手答不出來的問題排最前面 */
const talk = () => {
  const need = chat.filter((m) => m.miss).map((m) => '・' + m.text);
  return [need.length ? `【想請 Emma 回覆】\n${need.join('\n')}\n` : '', '【和小助手的對話】', ...chat.map((m) => (m.who === 'me' ? '客人：' : '小助手：') + m.text)].filter(Boolean).join('\n');
};
$('botBtn').addEventListener('click', () => openBot($('bot').hidden));
$('botX').addEventListener('click', () => { openBot(false); $('botBtn').focus(); });
$('bot').addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.isComposing) { openBot(false); $('botBtn').focus(); } });
$('ask').addEventListener('submit', (e) => { e.preventDefault(); const v = $('askI').value; $('askI').value = ''; ask(v); });
$('quick').addEventListener('click', (e) => { const b = e.target.closest('[data-ask]'); if (b) ask(b.dataset.ask); });
document.querySelectorAll('#bar a').forEach((a) => a.addEventListener('click', () => openBot(false)));
$('copyChat').addEventListener('click', (e) => flash(e.currentTarget, talk()));
$('toForm').addEventListener('click', () => { openBot(false); $('contact').scrollIntoView(); $('n').focus({ preventScroll: true }); });
new IntersectionObserver((e) => document.body.classList.toggle('filling', e[0].isIntersecting)).observe($('form'));

/* 寫信：網站不送出任何東西，只打開訪客自己的信箱 */
const MAIL = SITE.email;
$('mail').textContent = MAIL; $('mail').href = 'mailto:' + MAIL;
$('copyMail').addEventListener('click', (e) => flash(e.currentTarget, MAIL));
const tell = (t, id) => { $('msg').textContent = t; if (id) $(id).focus(); };
const letter = (withChat) => {
  if (!$('n').value.trim()) return tell('請填寫稱呼', 'n');
  if (!$('m').value.trim()) return tell('請簡單說明需求', 'm');
  const name = $('n').value.trim(), type = $('t').value;
  return { subject: `${$('rush').checked ? '【急件】' : ''}【諮詢】${type}｜${name}`, body: `稱呼：${name}\n服務：${type}\n${$('rush').checked ? '急件：是\n' : ''}\n需求說明：\n${$('m').value.trim()}\n${withChat && chat.length && $('chatOk').checked ? `\n${talk()}\n` : ''}` };
};
/* 網址太長時信箱會打不開（Windows 的上限特別短）：先試著只複製對話，還是太長就整封複製 */
const WIN = /Windows/.test(navigator.userAgent), link = (l) => `subject=${encodeURIComponent(l.subject)}&body=${encodeURIComponent(l.body.replace(/\n/g, '\r\n'))}`;
/* 手機：Gmail 網頁版不收帶過去的內容，改開 Gmail App；同時先複製整封，信箱沒設定好也能貼上 */
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), DROID = /Android/.test(navigator.userAgent), PHONE = IOS || DROID;
const prepare = (max) => {
  const full = letter(true); if (!full) return null;
  if (PHONE) {
    copy(full.body).then((ok) => tell(ok ? `整封內容也幫你複製好了。信箱沒有打開或內容是空的，直接在信裡貼上，寄到 ${MAIL}。` : `信箱沒有打開的話，請按「複製內容」，貼到信裡寄到 ${MAIL}。`));
    return link(full).length <= max ? full : { subject: full.subject, body: '（請在這裡貼上剛才複製的內容）\n' };
  }
  if (link(full).length <= max) { tell('已打開你的信箱，記得按寄出。沒有反應的話，請按「複製內容」，貼到信裡寄給我。'); return full; }
  const brief = letter(false), short = link(brief).length <= max - 200;
  copy(short ? talk() : full.body).then((ok) => tell(ok ? `${short ? '對話' : '內容'}比較長，已經幫你複製好，請在信裡貼上再寄出。` : '內容比較長，請按「複製內容」，再貼到信裡寄出。'));
  return short ? { subject: brief.subject, body: brief.body + '\n（請在這裡貼上剛才複製的對話）\n' } : { subject: full.subject, body: '（請在這裡貼上剛才複製的內容）\n' };
};
$('form').addEventListener('submit', (e) => { e.preventDefault(); const l = prepare(WIN ? 1900 : 7000); if (l) location.href = `mailto:${MAIL}?${link(l)}`; });
if (PHONE) $('viaGmail').textContent = '用 Gmail App 寄';
$('viaGmail').addEventListener('click', () => {
  const l = prepare(7000); if (!l) return;
  if (IOS) { location.href = `googlegmail:///co?to=${encodeURIComponent(MAIL)}&${link(l)}`; return; }
  if (DROID) { location.href = `intent:${MAIL}?${link(l)}#Intent;scheme=mailto;action=android.intent.action.SENDTO;package=com.google.android.gm;end`; return; }
  window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(MAIL)}&su=${encodeURIComponent(l.subject)}&body=${encodeURIComponent(l.body)}`, '_blank', 'noopener,noreferrer');
});
$('copyAll').addEventListener('click', async (e) => { const l = letter(true); if (l) { tell(''); await flash(e.currentTarget, `主旨：${l.subject}\n\n${l.body}`); } });
draw(); drawBot(); mark();
/* 中文只在詞和詞之間換行，不把「營運」「知道」拆成兩行；瀏覽器不支援時維持原本的換行 */
if (window.Intl && Intl.Segmenter) {
  const seg = new Intl.Segmenter('zh-Hant', { granularity: 'word' }), HAN = /\p{Script=Han}/u;
  const KEEP = ['1\u00a0次', '2\u00a0次', '單面', '雙面', '定稿', '主旨', '前台加後台', '單張', '主視覺', '也實際在顧電商', '原始檔', '報價時', '網頁版寄', '省掉哪一步', '一查就知道', '電商營運', '社群圖文', '社群貼文', '計費明細', '參考圖', '試算表', '上架', '對單', '回客人', '送印', '另外報價', '急件費', '看稿', '尾款', '毛片', '叫貨量', '品編', '賣點文案', '線上型錄', '剪輯', '寄出'];
  const cut = (t) => {
    const out = []; let i = 0;
    const words = [...seg.segment(t)];
    while (i < words.length) {
      const at = words[i].index, k = KEEP.find((w) => t.startsWith(w, at));
      if (k) { let j = i; while (j < words.length && words[j].index < at + k.length) j++; const end = j < words.length ? words[j].index : t.length; out.push(t.slice(at, end)); i = j; } else { out.push(words[i].segment); i++; }
    }
    /* 標點跟著前一個詞，開頭括號跟著後一個詞；落單的字（圖、碼、短…）和旁邊的詞黏在一起，只有虛詞前後可以斷 */
    const FN = '與和在也就都還後再把會為已可含多或用從到依先不是我你他要能看改並而但讓給被比更最', r = []; let open = false;
    for (const w of out) {
      const last = r[r.length - 1], one = w.length === 1 && HAN.test(w), body = last === undefined ? '' : last;
      const glue = last !== undefined && (!/[\p{L}\p{N}「『（(]/u.test(w[0]) || /^[的了著過得地們嗎吧呢]$/.test(w) || /[「『（(\d$]$/.test(last) || !HAN.test(last + w)
        || (open && /[\p{L}]$/u.test(body)) || (one && !FN.includes(w) && /\p{Script=Han}$/u.test(body) && !(FN.includes(body)) && body.length < 5));
      if (glue) { r[r.length - 1] += w; open = false; } else { r.push(w); open = one && !FN.includes(w); }
    }
    return r;
  };
  const SKIP = '#bar,.tabs,.tab,.chip,.fee>summary,.it i,.tm i,script,style,textarea,select,input,noscript';
  const wrap = (root) => {
    const tw = document.createTreeWalker(root, 4), L = [];
    if (root.nodeType === 3) L.push(root); else while (tw.nextNode()) L.push(tw.currentNode);
    for (const n of L) {
      if (!n.parentElement || n.data.trim().length < 7 || n.parentElement.closest(SKIP) || !HAN.test(n.data)) continue;
      const w = cut(n.data); if (w.length < 2) continue;
      const f = document.createDocumentFragment(); w.forEach((x, i) => { if (i) f.append(document.createElement('wbr')); f.append(x); }); n.replaceWith(f);
    }
  };
  document.documentElement.classList.add('ph');
  const eye = new MutationObserver((ms) => { eye.disconnect(); ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.isConnected && (n.nodeType === 1 || n.nodeType === 3)) wrap(n); })); look(); });
  const look = () => eye.observe(document.body, { childList: true, subtree: true });
  wrap(document.body); look();
}
}
