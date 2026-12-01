/* 구역 주소록 — 기기 안에만 저장하는 교회 구역 주소록 웹앱 */
'use strict';

/* ---------------- 공통 도구 ---------------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const digits = s => String(s || '').replace(/\D/g, '');
function fmtPhone(s) {
  const d = digits(s);
  if (/^01\d{8,9}$/.test(d)) return d.length === 10 ? `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}` : `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
  if (/^02\d{7,8}$/.test(d)) return d.length === 9 ? `02-${d.slice(2, 5)}-${d.slice(5)}` : `02-${d.slice(2, 6)}-${d.slice(6)}`;
  if (/^0\d{9,10}$/.test(d)) return d.length === 10 ? `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}` : `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
  return String(s || '').trim();
}
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} }
};
const CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const CHO_BASE = { 'ㄲ': 'ㄱ', 'ㄸ': 'ㄷ', 'ㅃ': 'ㅂ', 'ㅆ': 'ㅅ', 'ㅉ': 'ㅈ' };
function chosung(name) {
  const c = (name || '').charCodeAt(0);
  if (c >= 0xAC00 && c <= 0xD7A3) { const ch = CHO[Math.floor((c - 0xAC00) / 588)]; return CHO_BASE[ch] || ch; }
  if (/[a-z]/i.test(name?.[0] || '')) return 'A-Z';
  return '#';
}
const koSort = (a, b) => (a.name || '').localeCompare(b.name || '', 'ko');

const ICON = {
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
  msg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
  map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15"/></svg>',
  books: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
  search: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>'
};

function toast(msg, ms = 2200) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, ms);
}

/* 모달: 버튼 목록을 받아 누른 값을 돌려줌 */
function modal({ title = '', body = '', big = '', html = '', buttons = [{ label: '확인', value: true, cls: 'primary' }], center = true, onMount }) {
  return new Promise(resolve => {
    const root = $('#modal-root');
    const bg = document.createElement('div');
    bg.className = 'modal-bg' + (center ? ' center' : '');
    bg.innerHTML = `<div class="modal${center ? ' center' : ''}" role="dialog" aria-modal="true">
      ${title ? `<h2>${esc(title)}</h2>` : ''}${body ? `<p>${esc(body)}</p>` : ''}${big ? `<div class="big">${esc(big)}</div>` : ''}${html}
      <div class="hrow" style="margin-top:6px">${buttons.map((b, i) => `<button class="btn ${b.cls || ''}" data-i="${i}">${esc(b.label)}</button>`).join('')}</div></div>`;
    const close = v => { bg.remove(); resolve(v); };
    bg.addEventListener('click', e => {
      if (e.target === bg) return close(null);
      const b = e.target.closest('button[data-i]');
      if (b) { const btn = buttons[+b.dataset.i]; close(typeof btn.value === 'function' ? btn.value(bg) : btn.value); }
    });
    root.appendChild(bg);
    onMount && onMount(bg);
    const f = $('input', bg); f ? f.focus() : $('button.primary', bg)?.focus();
  });
}
const confirmBox = (title, body, ok = '확인', danger = false) =>
  modal({ title, body, buttons: [{ label: '취소', value: false }, { label: ok, value: true, cls: danger ? 'danger' : 'primary' }] });

async function confirmCall(p, which = 'phone') {
  const num = which === 'home' ? p.home : p.phone;
  if (!digits(num)) return;
  const ok = await modal({
    title: '전화 걸기', body: `${p.name}님께 전화할까요?`, big: fmtPhone(num),
    buttons: [{ label: '취소', value: false }, { label: '전화 걸기', value: true, cls: 'primary' }]
  });
  if (ok) location.href = 'tel:' + digits(num);
}

/* ---------------- 저장소 (IndexedDB) ---------------- */
const DB = {
  _db: null,
  open() {
    if (this._db) return Promise.resolve(this._db);
    return new Promise((res, rej) => {
      const r = indexedDB.open('guyeok-juso', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('books', { keyPath: 'id' });
      r.onsuccess = () => { this._db = r.result; res(r.result); };
      r.onerror = () => rej(r.error);
    });
  },
  async tx(mode, fn) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const t = db.transaction('books', mode); const s = t.objectStore('books');
      const out = fn(s); t.oncomplete = () => res(out && out.result !== undefined ? out.result : out); t.onerror = () => rej(t.error);
    });
  },
  all() { return this.tx('readonly', s => s.getAll()); },
  get(id) { return this.tx('readonly', s => s.get(id)); },
  put(b) { return this.tx('readwrite', s => s.put(b)); },
  del(id) { return this.tx('readwrite', s => s.delete(id)); }
};
const cache = { books: null };
async function loadBooks() { cache.books = await DB.all(); return cache.books; }
async function saveBook(b) { b.updatedAt = Date.now(); await DB.put(b); await loadBooks(); }
const getBook = id => (cache.books || []).find(b => b.id === id);

/* ---------------- 암호화 ---------------- */
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = buf => { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const hex = buf => [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, '0')).join('');
const KDF_ITER = 250000;
async function deriveKey(pw, salt, iter = KDF_ITER) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function encryptJSON(obj, pw) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(pw, salt);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj)));
  return { v: 1, kdf: 'PBKDF2-SHA256', iter: KDF_ITER, salt: b64(salt), iv: b64(iv), data: b64(ct) };
}
async function decryptJSON(pkg, pw) {
  const key = await deriveKey(pw, unb64(pkg.salt), pkg.iter || KDF_ITER);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(pkg.iv) }, key, unb64(pkg.data));
  return JSON.parse(dec.decode(pt));
}
const HASH_ITER = 20000;
async function phoneHash(phone, saltB64) {
  const base = await crypto.subtle.importKey('raw', enc.encode(digits(phone)), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: unb64(saltB64), iterations: HASH_ITER, hash: 'SHA-256' }, base, 128);
  return hex(bits);
}

/* ---------------- GitHub 공유 ---------------- */
function ghConf() {
  const c = LS.get('gh', {}) || {};
  if (!c.owner || !c.repo) {
    const m = location.hostname.match(/^([^.]+)\.github\.io$/);
    if (m) { c.owner = c.owner || m[1]; c.repo = c.repo || location.pathname.split('/').filter(Boolean)[0] || ''; }
  }
  return c;
}
async function ghReq(method, path, body) {
  const c = ghConf();
  if (!c.token || !c.owner || !c.repo) throw new Error('관리자 연결(GitHub 토큰)이 설정되지 않았습니다. 설정에서 먼저 연결해 주세요.');
  const r = await fetch(`https://api.github.com/repos/${c.owner}/${c.repo}/contents/${path}`, {
    method, headers: { Authorization: `Bearer ${c.token}`, Accept: 'application/vnd.github+json' }, body: body ? JSON.stringify(body) : undefined
  });
  if (r.status === 404 && method === 'GET') return null;
  if (!r.ok) { const t = await r.text(); throw new Error(`GitHub 오류 ${r.status}: ${t.slice(0, 160)}`); }
  return r.status === 204 ? {} : r.json();
}
const utf8b64 = s => b64(enc.encode(s));
async function ghPutFile(path, text, message) {
  const cur = await ghReq('GET', path);
  return ghReq('PUT', path, { message, content: utf8b64(text), sha: cur?.sha });
}
async function ghDeleteFile(path, message) {
  const cur = await ghReq('GET', path);
  if (cur?.sha) await ghReq('DELETE', path, { message, sha: cur.sha });
}
async function ghReadJSON(path) {
  const cur = await ghReq('GET', path);
  if (!cur) return null;
  return JSON.parse(dec.decode(unb64(cur.content.replace(/\n/g, ''))));
}
async function fetchSharedIndex() {
  const r = await fetch(`shared/index.json?t=${Date.now()}`, { cache: 'no-store' });
  if (!r.ok) throw new Error('공유 목록을 불러오지 못했습니다.');
  return r.json();
}
async function fetchSharedBook(id) {
  const r = await fetch(`shared/${id}.json?t=${Date.now()}`, { cache: 'no-store' });
  if (!r.ok) throw new Error('공유 주소록 파일을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
  return r.json();
}
function bookPayload(b) {
  return { id: b.shareId || b.id, church: b.church, district: b.district, group: b.group, people: b.people, families: b.families, updatedAt: Date.now() };
}
async function shareBook(b, pw) {
  const shareId = b.shareId || ('b' + uid());
  b.shareId = shareId;
  const payload = bookPayload(b);
  const pkg = await encryptJSON(payload, pw);
  const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
  const phones = [...new Set(b.people.flatMap(p => [p.phone, p.home]).map(digits).filter(d => d.length >= 9))];
  const hashes = []; for (const ph of phones) hashes.push(await phoneHash(ph, salt));
  await ghPutFile(`shared/${shareId}.json`, JSON.stringify(pkg), `update shared book ${shareId}`);
  const idx = (await ghReadJSON('shared/index.json')) || { version: 1, books: [] };
  idx.books = (idx.books || []).filter(x => x.id !== shareId);
  idx.books.push({ id: shareId, title: bookTitle(b), updatedAt: payload.updatedAt, count: b.people.length, salt, hashes });
  await ghPutFile('shared/index.json', JSON.stringify(idx, null, 1), `update index ${shareId}`);
  b.sharePw = pw; b.sharedAt = payload.updatedAt;
  await saveBook(b);
}
async function unshareBook(b) {
  const id = b.shareId; if (!id) return;
  await ghDeleteFile(`shared/${id}.json`, `remove shared book ${id}`);
  const idx = (await ghReadJSON('shared/index.json')) || { version: 1, books: [] };
  idx.books = (idx.books || []).filter(x => x.id !== id);
  await ghPutFile('shared/index.json', JSON.stringify(idx, null, 1), `remove ${id} from index`);
  delete b.shareId; delete b.sharePw; delete b.sharedAt;
  await saveBook(b);
}
async function refreshSharedCopy(b, { quiet = true } = {}) {
  if (!b.sharedFrom) return false;
  try {
    const idx = await fetchSharedIndex();
    const meta = (idx.books || []).find(x => x.id === b.sharedFrom);
    if (!meta) { if (!quiet) toast('관리자가 공유를 멈춘 주소록입니다.'); return false; }
    if (meta.updatedAt <= (b.remoteUpdatedAt || 0)) { if (!quiet) toast('이미 최신입니다.'); return false; }
    const pkg = await fetchSharedBook(b.sharedFrom);
    let data;
    try { data = await decryptJSON(pkg, b.password); }
    catch { if (!quiet) toast('비밀번호가 바뀌었습니다. 내 번호로 찾기에서 다시 열어 주세요.', 3500); return false; }
    Object.assign(b, { church: data.church, district: data.district, group: data.group, people: data.people, families: data.families, remoteUpdatedAt: meta.updatedAt });
    await saveBook(b);
    if (!quiet) toast('새 내용으로 바꿨습니다.');
    return true;
  } catch (e) { if (!quiet) toast(e.message, 3000); return false; }
}

/* ---------------- 주소록 모델 ---------------- */
function bookTitle(b) {
  return [b.church, b.district && `${b.district}교구`, b.group && `${b.group}구역`].filter(Boolean).join(' ') + ' 주소록';
}
function familyMembers(b, fid) {
  return b.people.filter(p => p.familyId === fid).sort((x, y) => (x.order ?? 0) - (y.order ?? 0));
}
function familyHead(b, fid) { return familyMembers(b, fid)[0]; }
function personSub(b, p) {
  const mem = familyMembers(b, p.familyId); const head = mem[0];
  const parts = [];
  if (mem.length > 1) parts.push(head && head.id !== p.id ? `${head.name} 가족 · ${p.relation || '가족'}` : '가족 대표');
  if (p.title) parts.push(p.title);
  if (p.group) parts.push(p.group);
  return parts.join(' · ');
}
function avatar(p, cls = 'av') {
  return `<div class="${cls}">${p.photo ? `<img src="${p.photo}" alt="">` : esc((p.name || '?').slice(0, 1))}</div>`;
}
function normalizeBook(b) {
  b.people = b.people || []; b.families = b.families || [];
  const fids = new Set(b.families.map(f => f.id));
  b.people.forEach((p, i) => {
    if (!p.id) p.id = uid();
    if (!p.familyId || !fids.has(p.familyId)) { const f = { id: uid() }; b.families.push(f); fids.add(f.id); p.familyId = f.id; }
    if (p.order == null) p.order = i;
  });
  const used = new Set(b.people.map(p => p.familyId));
  b.families = b.families.filter(f => used.has(f.id));
  return b;
}

/* ---------------- 화면 전환 ---------------- */
const app = $('#app');
const ui = { q: '', mode: LS.get('viewMode', 'abc'), scroll: {}, pending: null };
function go(h) { if (location.hash === h) render(); else location.hash = h; }
window.addEventListener('hashchange', render);

async function render() {
  const prevKey = render._key; if (prevKey) ui.scroll[prevKey] = window.scrollY;
  const h = location.hash.replace(/^#\/?/, '');
  const parts = h.split('/').filter(Boolean);
  render._key = h;
  if (!cache.books) await loadBooks();
  try {
    if (!parts.length) {
      const last = LS.get('lastBook'); if (!render._booted && last && getBook(last)) { render._booted = true; return go(`#/b/${last}`); }
      render._booted = true; viewHome();
    } else if (parts[0] === 'find') viewFind();
    else if (parts[0] === 'settings') viewSettings();
    else if (parts[0] === 'import') viewImport();
    else if (parts[0] === 'new') viewNewBook();
    else if (parts[0] === 'b') {
      const b = getBook(parts[1]); if (!b) return go('#/');
      LS.set('lastBook', b.id);
      if (!parts[2]) viewBook(b);
      else if (parts[2] === 'p') viewPerson(b, parts[3]);
      else if (parts[2] === 'edit') viewEdit(b, parts[3]);
      else if (parts[2] === 'share') viewShare(b);
      else if (parts[2] === 'menu') viewBookMenu(b);
      else viewBook(b);
    } else viewHome();
  } catch (e) { console.error(e); app.innerHTML = `<div class="wrap pad"><p>문제가 생겼습니다: ${esc(e.message)}</p><button class="btn" onclick="location.hash='#/'">처음으로</button></div>`; }
  requestAnimationFrame(() => window.scrollTo(0, ui.scroll[h] || 0));
}

function tabbar(b, active) {
  const ro = !!b.sharedFrom;
  const tabs = ro
    ? [['list', '주소록', `#/b/${b.id}`], ['refresh', '새로고침', 'refresh'], ['books', '주소록 목록', '#/'], ['gear', '설정', `#/b/${b.id}/menu`]]
    : [['list', '주소록', `#/b/${b.id}`], ['plus', '추가', `#/b/${b.id}/edit/new`], ['share', '공유', `#/b/${b.id}/share`], ['gear', '설정', `#/b/${b.id}/menu`]];
  return `<nav class="tabbar"><div class="in">${tabs.map(([ic, l, href]) => `<button data-go="${href}" class="${active === l ? 'on' : ''}">${ICON[ic]}<span>${l}</span></button>`).join('')}</div></nav>`;
}
function bindTabbar(b) {
  $$('.tabbar button').forEach(btn => btn.onclick = async () => {
    const g = btn.dataset.go;
    if (g === 'refresh') { toast('확인하는 중…'); const ch = await refreshSharedCopy(b, { quiet: false }); if (ch) render(); return; }
    go(g);
  });
}

/* ----- 홈: 내 주소록 목록 ----- */
function viewHome() {
  const books = (cache.books || []).slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  app.innerHTML = `<div class="wrap pad">
    <div class="top"><div class="t"><small>내 기기에만 저장됩니다</small><h1>주소록</h1></div>
      <button class="iconbtn" data-go="#/settings" aria-label="설정">${ICON.gear}</button></div>
    <div class="stack" style="margin-top:14px">
      ${books.length ? books.map(b => `<button class="bookcard" data-go="#/b/${b.id}">
        <div class="ic">${esc(b.group || (b.district || '주')[0])}</div>
        <div style="min-width:0"><b>${esc(bookTitle(b))}${b.sharedFrom ? '<span class="badge">공유받음</span>' : b.shareId ? '<span class="badge">공유 중</span>' : ''}</b>
        <span class="sub">${b.people.length}명</span></div></button>`).join('')
      : `<div class="empty">아직 주소록이 없습니다.<br>엑셀·PDF·사진 파일로 만들거나,<br>구역에서 공유한 주소록을 찾아보세요.</div>`}
    </div>
    <div class="section-t">새 주소록</div>
    <div class="stack">
      <button class="btn primary block" id="pick">파일로 만들기 (엑셀·PDF·사진)</button>
      <button class="btn block" data-go="#/find">내 번호로 공유 주소록 찾기</button>
      <button class="btn block" data-go="#/new">빈 주소록 만들기</button>
    </div>
    <p class="help" style="margin-top:18px">홈 화면에 추가해 두면 앱처럼 쓸 수 있습니다. 아이폰은 Safari 공유 버튼 → "홈 화면에 추가", 안드로이드는 크롬 메뉴 → "홈 화면에 추가".</p>
    <input type="file" id="file" hidden accept=".xlsx,.xls,.xlsm,.csv,.pdf,.json,image/*">
  </div>`;
  bindGo();
  $('#pick').onclick = () => $('#file').click();
  $('#file').onchange = e => { const f = e.target.files[0]; if (f) startImport(f); };
}
function bindGo(root = app) { $$('[data-go]', root).forEach(el => { if (!el.closest('.tabbar')) el.onclick = () => go(el.dataset.go); }); }

/* ----- 빈 주소록 ----- */
function viewNewBook() {
  app.innerHTML = `<div class="wrap pad">
    <button class="back" data-go="#/">‹ 목록</button>
    <div class="top"><div class="t"><h1>빈 주소록 만들기</h1></div></div>
    ${titleFields({ church: LS.get('lastChurch', ''), district: '', group: '' })}
    <button class="btn primary block" id="mk">만들기</button></div>`;
  bindGo();
  $('#mk').onclick = async () => {
    const t = readTitleFields(); LS.set('lastChurch', t.church);
    const b = { id: uid(), ...t, people: [], families: [], createdAt: Date.now() };
    await saveBook(b); go(`#/b/${b.id}`);
  };
}
function titleFields(t) {
  return `<div class="hrow">
    <label class="f"><span>교회</span><input id="t-church" value="${esc(t.church)}" placeholder="예: 안양교회"></label></div>
    <div class="hrow"><label class="f"><span>교구</span><input id="t-district" value="${esc(t.district)}" placeholder="예: 호계"></label>
    <label class="f"><span>구역</span><input id="t-group" value="${esc(t.group)}" placeholder="예: 541" inputmode="text"></label></div>
    <p class="help" id="t-preview" style="margin:-4px 0 14px"></p>`;
}
function readTitleFields() {
  const clean = (v, suf) => v.trim().replace(new RegExp(suf + '$'), '').trim();
  return { church: $('#t-church').value.trim(), district: clean($('#t-district').value, '교구'), group: clean($('#t-group').value, '구역') };
}
function bindTitlePreview() {
  const upd = () => { const t = readTitleFields(); $('#t-preview').textContent = '이름: ' + bookTitle(t); };
  ['#t-church', '#t-district', '#t-group'].forEach(s => $(s).addEventListener('input', upd)); upd();
}

/* ----- 주소록 목록 화면 ----- */
function viewBook(b) {
  if (b.sharedFrom && !viewBook._checked?.[b.id]) {
    (viewBook._checked ||= {})[b.id] = true;
    refreshSharedCopy(b).then(ch => { if (ch && location.hash === `#/b/${b.id}`) render(); });
  }
  const small = [b.church, b.district && `${b.district}교구`].filter(Boolean).join(' · ');
  app.innerHTML = `<div class="wrap">
    <div class="pad">
      <div class="top"><div class="t"><small>${esc(small || ' ')}</small><h1>${esc(b.group ? `${b.group}구역` : bookTitle(b))}</h1></div>
        <button class="iconbtn" data-go="#/" aria-label="주소록 목록">${ICON.books}</button></div>
      <div class="search">${ICON.search}<input id="q" type="search" placeholder="이름·번호·주소로 찾기" value="${esc(ui.q)}" autocomplete="off"></div>
      <div class="seg" role="tablist"><button data-m="abc" class="${ui.mode === 'abc' ? 'on' : ''}">가나다순</button><button data-m="fam" class="${ui.mode === 'fam' ? 'on' : ''}">가족별</button></div>
    </div>
    <div class="list" id="list"></div>
    ${tabbar(b, '주소록')}</div>`;
  bindGo(); bindTabbar(b);
  const draw = () => { $('#list').innerHTML = listHTML(b); bindList(b); };
  $('#q').addEventListener('input', e => { ui.q = e.target.value; draw(); });
  $$('.seg button').forEach(x => x.onclick = () => { ui.mode = x.dataset.m; LS.set('viewMode', ui.mode); $$('.seg button').forEach(y => y.classList.toggle('on', y === x)); draw(); });
  draw();
}
function matches(p, q) {
  if (!q) return true;
  const s = q.trim().toLowerCase(); const d = digits(q);
  return (p.name || '').toLowerCase().includes(s) || (d.length >= 3 && (digits(p.phone).includes(d) || digits(p.home).includes(d)))
    || (p.address || '').includes(q.trim()) || (p.address2 || '').includes(q.trim());
}
function rowHTML(b, p) {
  return `<div class="row" data-pid="${p.id}" role="button" tabindex="0">${avatar(p)}<div class="who"><div class="nm">${esc(p.name)}</div><div class="sub">${esc(personSub(b, p) || fmtPhone(p.phone))}</div></div>
    ${digits(p.phone) ? `<button class="call" data-call="${p.id}" aria-label="${esc(p.name)}에게 전화">${ICON.phone}</button>` : ''}</div>`;
}
function listHTML(b) {
  const people = b.people.filter(p => matches(p, ui.q));
  if (!b.people.length) return `<div class="empty">아직 사람이 없습니다.<br>아래 "추가"를 눌러 넣어 주세요.</div>`;
  if (!people.length) return `<div class="empty">찾는 사람이 없습니다.</div>`;
  if (ui.mode === 'fam') {
    const fams = b.families.map(f => ({ f, mem: familyMembers(b, f.id) })).filter(x => x.mem.length)
      .sort((x, y) => (x.f.order ?? 0) - (y.f.order ?? 0) || koSort(x.mem[0], y.mem[0]));
    return fams.map(({ mem }) => {
      const shown = mem.filter(p => people.includes(p)); if (!shown.length) return '';
      return `<div class="famhead"><span>${esc(mem[0].name)} 가족</span><span>${mem.length}명</span></div>` + shown.map(p => rowHTML(b, p)).join('');
    }).join('');
  }
  const sorted = people.slice().sort(koSort); let last = ''; let out = '';
  for (const p of sorted) { const c = chosung(p.name); if (c !== last) { out += `<div class="idx">${c}</div>`; last = c; } out += rowHTML(b, p); }
  return out;
}
function bindList(b) {
  $$('#list .row').forEach(r => {
    r.onclick = e => { if (e.target.closest('[data-call]')) return; go(`#/b/${b.id}/p/${r.dataset.pid}`); };
    r.onkeydown = e => { if (e.key === 'Enter') go(`#/b/${b.id}/p/${r.dataset.pid}`); };
  });
  $$('#list [data-call]').forEach(c => c.onclick = e => { e.stopPropagation(); confirmCall(b.people.find(p => p.id === c.dataset.call)); });
}

/* ----- 상세 ----- */
function viewPerson(b, pid) {
  const p = b.people.find(x => x.id === pid); if (!p) return go(`#/b/${b.id}`);
  const mem = familyMembers(b, p.familyId);
  const own = [p.address, p.address2].filter(Boolean).join(' ');
  const headP = mem[0]; const famAddr = !own && headP && headP.id !== p.id ? [headP.address, headP.address2].filter(Boolean).join(' ') : '';
  const addr = own || famAddr; const addrMain = p.address || (famAddr ? headP.address : '') || addr;
  const kv = (k, v) => v ? `<div class="kv"><div class="k">${k}</div><div class="v">${esc(v)}</div></div>` : '';
  const meta = [p.relation && mem.length > 1 ? (mem[0].id === p.id ? '가족 대표' : `${mem[0].name}님의 ${p.relation}`) : '', p.title, p.gender].filter(Boolean).join(' · ');
  const other = [kv('교제구분', p.group), kv('직분', p.role), kv('봉사부서', p.dept), kv('구원일', p.salvation), kv('생년월일', p.birth), kv('직장', p.job), kv('직장전화', p.jobTel), kv('메모', p.note)].join('');
  app.innerHTML = `<div class="wrap pad">
    <div style="display:flex;justify-content:space-between;align-items:center"><button class="back" data-go="#/b/${b.id}">‹ 주소록</button>
      ${b.sharedFrom ? '' : `<button class="back" data-go="#/b/${b.id}/edit/${p.id}">수정</button>`}</div>
    <div class="detail-hero">${avatar(p, 'ph')}<h2>${esc(p.name)}</h2><div class="meta">${esc(meta)}</div></div>
    ${digits(p.phone) ? `<div class="actions"><button class="btn" id="a-call">${ICON.phone}전화</button><button class="btn" id="a-sms">${ICON.msg}문자</button>${addr ? `<button class="btn" id="a-map">${ICON.map}지도</button>` : ''}</div>` : ''}
    <div class="card"><h3>연락처</h3>
      ${digits(p.phone) ? `<div class="kv"><div class="k">휴대폰</div><div class="v">${esc(fmtPhone(p.phone))}</div><button class="mini" data-act="call">전화</button><button class="mini" data-act="sms">문자</button></div>` : '<div class="kv"><div class="v" style="color:var(--muted)">휴대폰 번호가 없습니다</div></div>'}
      ${digits(p.home) ? `<div class="kv"><div class="k">집전화</div><div class="v">${esc(fmtPhone(p.home))}</div><button class="mini" data-act="home">전화</button></div>` : ''}
    </div>
    <div class="card"><h3>주소${famAddr ? ' (가족 대표 주소)' : ''}</h3>
      ${addr ? `<div class="kv"><div class="v">${esc(addr)}</div></div><div class="kv" style="gap:8px"><button class="mini" data-act="copy">주소 복사</button><a class="mini" style="text-decoration:none" target="_blank" rel="noopener" href="https://map.naver.com/p/search/${encodeURIComponent(addrMain)}">네이버 지도</a></div>`
        : '<div class="kv"><div class="v" style="color:var(--muted)">주소가 없습니다</div></div>'}
    </div>
    <div class="card"><h3>가족관계 (${mem.length}명)</h3>
      ${mem.map(m => `<button class="famrow" data-go="#/b/${b.id}/p/${m.id}" ${m.id === p.id ? 'aria-current="true"' : ''}>${avatar(m)}<span style="font-weight:${m.id === p.id ? 800 : 600}">${esc(m.name)}</span><span class="rel">${esc(mem[0].id === m.id ? '대표' : (m.relation || '가족'))}</span></button>`).join('')}
    </div>
    ${other ? `<div class="card"><h3>그 밖의 정보</h3>${other}</div>` : ''}
    <div style="height:30px"></div></div>`;
  bindGo();
  const sms = () => { location.href = 'sms:' + digits(p.phone); };
  $('#a-call') && ($('#a-call').onclick = () => confirmCall(p));
  $('#a-sms') && ($('#a-sms').onclick = sms);
  $('#a-map') && ($('#a-map').onclick = () => window.open(`https://map.naver.com/p/search/${encodeURIComponent(addrMain)}`, '_blank'));
  $$('[data-act]').forEach(x => x.onclick = async () => {
    const a = x.dataset.act;
    if (a === 'call') confirmCall(p); else if (a === 'home') confirmCall(p, 'home'); else if (a === 'sms') sms();
    else if (a === 'copy') { try { await navigator.clipboard.writeText(addr); toast('주소를 복사했습니다.'); } catch { toast(addr, 4000); } }
  });
}

/* ----- 추가·수정 ----- */
const FIELDS = [
  ['relation', '관계', '본인, 처, 남편, 자녀, 모, 부 등'], ['gender', '성별', '남 / 여'], ['title', '호칭', '형제, 자매, 집사 등'],
  ['group', '교제구분', '봉사회, 어머니회 등'], ['role', '교회 직분', ''], ['dept', '봉사부서', ''],
  ['birth', '생년월일', '1970.01.01'], ['salvation', '구원일', '2000.01.01'], ['home', '집전화', ''],
  ['address', '주소', '도로명 주소'], ['address2', '상세주소', '동·호수'], ['job', '직장', ''], ['jobTel', '직장전화', ''], ['note', '메모', '']
];
function viewEdit(b, pid) {
  if (b.sharedFrom) return go(`#/b/${b.id}`);
  const isNew = pid === 'new';
  const p = isNew ? { id: uid(), name: '', phone: '' } : { ...b.people.find(x => x.id === pid) };
  if (!isNew && !p.name && !p.id) return go(`#/b/${b.id}`);
  const fams = b.families.map(f => familyMembers(b, f.id)).filter(m => m.length).sort((x, y) => koSort(x[0], y[0]));
  let photo = p.photo || '';
  app.innerHTML = `<div class="wrap pad">
    <button class="back" data-go="${isNew ? `#/b/${b.id}` : `#/b/${b.id}/p/${p.id}`}">‹ 취소</button>
    <div class="top"><div class="t"><h1>${isNew ? '사람 추가' : '정보 수정'}</h1></div></div>
    <div class="photo-edit"><div class="ph" id="ph">${photo ? `<img src="${photo}" alt="">` : '사진 없음'}</div>
      <div class="stack" style="flex:1"><button class="btn" id="ph-pick">사진 고르기·찍기</button><button class="btn" id="ph-del" ${photo ? '' : 'hidden'}>사진 빼기</button></div>
      <input type="file" id="ph-file" accept="image/*" hidden></div>
    <label class="f"><span>이름 *</span><input id="f-name" value="${esc(p.name)}" autocomplete="off"></label>
    <label class="f"><span>휴대폰</span><input id="f-phone" value="${esc(fmtPhone(p.phone))}" inputmode="tel" placeholder="010-0000-0000"></label>
    <label class="f"><span>가족</span><select id="f-fam">
      <option value="__new">새 가족 (이 사람이 대표)</option>
      ${fams.map(m => `<option value="${m[0].familyId}" ${m[0].familyId === p.familyId ? 'selected' : ''}>${esc(m[0].name)} 가족 (${m.length}명)</option>`).join('')}
    </select></label>
    ${FIELDS.map(([k, l, ph]) => `<label class="f"><span>${l}</span>${k === 'note' ? `<textarea id="f-${k}" placeholder="${esc(ph)}">${esc(p[k] || '')}</textarea>` : `<input id="f-${k}" value="${esc(p[k] || '')}" placeholder="${esc(ph)}" ${k === 'home' || k === 'jobTel' ? 'inputmode="tel"' : ''}>`}</label>`).join('')}
    <div class="stack" style="margin:8px 0 30px"><button class="btn primary block" id="save">저장</button>
    ${isNew ? '' : '<button class="btn danger block" id="del">이 사람 삭제</button>'}</div></div>`;
  bindGo();
  if (isNew && !fams.length) $('#f-fam').value = '__new';
  if (isNew && fams.length) $('#f-fam').value = '__new';
  $('#ph-pick').onclick = () => $('#ph-file').click();
  $('#ph-file').onchange = async e => { const f = e.target.files[0]; if (!f) return; photo = await resizeImage(f, 360); $('#ph').innerHTML = `<img src="${photo}" alt="">`; $('#ph-del').hidden = false; };
  $('#ph-del').onclick = () => { photo = ''; $('#ph').textContent = '사진 없음'; $('#ph-del').hidden = true; };
  $('#save').onclick = async () => {
    const name = $('#f-name').value.trim(); if (!name) { toast('이름을 넣어 주세요.'); $('#f-name').focus(); return; }
    const np = { ...p, name, phone: fmtPhone($('#f-phone').value), photo };
    FIELDS.forEach(([k]) => np[k] = $(`#f-${k}`).value.trim());
    np.home = np.home ? fmtPhone(np.home) : ''; np.jobTel = np.jobTel ? fmtPhone(np.jobTel) : '';
    const fv = $('#f-fam').value;
    if (fv === '__new') {
      if (!(np.familyId && !isNew && familyMembers(b, np.familyId).length === 1)) { const f = { id: uid(), order: b.families.length }; b.families.push(f); np.familyId = f.id; }
      np.order = 0;
    } else if (fv !== p.familyId) { np.familyId = fv; np.order = Math.max(-1, ...familyMembers(b, fv).map(m => m.order ?? 0)) + 1; }
    const i = b.people.findIndex(x => x.id === np.id);
    if (i >= 0) b.people[i] = np; else b.people.push(np);
    normalizeBook(b); await saveBook(b); toast('저장했습니다.');
    go(`#/b/${b.id}/p/${np.id}`);
  };
  $('#del') && ($('#del').onclick = async () => {
    if (!(await confirmBox('삭제할까요?', `${p.name}님을 주소록에서 지웁니다. 되돌릴 수 없습니다.`, '삭제', true))) return;
    b.people = b.people.filter(x => x.id !== p.id); normalizeBook(b); await saveBook(b); toast('삭제했습니다.'); go(`#/b/${b.id}`);
  });
}

/* ----- 공유 (관리자) ----- */
function viewShare(b) {
  if (b.sharedFrom) return go(`#/b/${b.id}`);
  const c = ghConf(); const ready = c.token && c.owner && c.repo;
  const appUrl = location.origin + location.pathname;
  const guide = `[${bookTitle(b)}]\n주소록 앱: ${appUrl}\n1) 링크를 열고 "내 번호로 공유 주소록 찾기"를 누릅니다.\n2) 내 휴대폰 번호를 넣고, 구역 비밀번호를 한 번 입력하면 됩니다.\n3) 홈 화면에 추가해 두면 앱처럼 열립니다.`;
  app.innerHTML = `<div class="wrap pad">
    <div class="top"><div class="t"><small>${esc(bookTitle(b))}</small><h1>공유</h1></div></div>
    <p class="help">공유하면 이 주소록이 비밀번호로 잠긴 파일이 되어 올라갑니다. 주소록에 번호가 있는 사람만 "내 번호로 찾기"로 찾을 수 있고, 비밀번호를 알아야 열립니다. 고치는 건 이 휴대폰에서만 할 수 있습니다.</p>
    ${!ready ? `<div class="card" style="padding:14px 16px"><b>먼저 관리자 연결이 필요합니다</b><p class="help" style="margin:6px 0 12px">공유 파일을 올리려면 GitHub 토큰을 한 번 넣어야 합니다.</p><button class="btn primary block" data-go="#/settings">관리자 연결하기</button></div>` : b.shareId ? `
      <div class="card" style="padding:14px 16px"><b>공유 중</b><p class="help" style="margin:4px 0 0">마지막 공유: ${new Date(b.sharedAt).toLocaleString('ko-KR')}<br>올린 뒤 구역원 화면에 반영되기까지 1~3분 걸립니다.</p></div>
      <div class="stack"><button class="btn primary block" id="sh-up">지금 내용으로 공유 갱신</button>
      <button class="btn block" id="sh-pw">비밀번호 바꾸기</button>
      <button class="btn block" id="sh-copy">구역원 안내 문구 복사</button>
      <button class="btn danger block" id="sh-stop">공유 멈추기</button></div>` : `
      <label class="f"><span>공유 비밀번호 (8자 이상 권장)</span><input id="pw1" type="password" autocomplete="new-password"></label>
      <label class="f"><span>비밀번호 확인</span><input id="pw2" type="password" autocomplete="new-password"></label>
      <button class="btn primary block" id="sh-go">공유 시작</button>`}
    <div class="progress" id="prog" hidden><i></i></div>
    <pre id="guide" class="help" style="white-space:pre-wrap;background:var(--soft);padding:12px;border-radius:10px;margin-top:18px">${esc(guide)}</pre>
    <div style="height:90px"></div>
    ${tabbar(b, '공유')}</div>`;
  bindGo(); bindTabbar(b);
  const busy = async (fn, okMsg) => {
    $('#prog').hidden = false; $('#prog i').style.width = '40%';
    $$('.btn').forEach(x => x.disabled = true);
    try { await fn(); $('#prog i').style.width = '100%'; toast(okMsg, 3000); render(); }
    catch (e) { toast(e.message, 4500); $$('.btn').forEach(x => x.disabled = false); $('#prog').hidden = true; }
  };
  $('#sh-go') && ($('#sh-go').onclick = () => {
    const a = $('#pw1').value, c2 = $('#pw2').value;
    if (a.length < 4) return toast('비밀번호를 4자 이상 넣어 주세요.');
    if (a !== c2) return toast('두 비밀번호가 다릅니다.');
    busy(() => shareBook(b, a), '공유했습니다. 1~3분 뒤부터 찾을 수 있습니다.');
  });
  $('#sh-up') && ($('#sh-up').onclick = () => busy(() => shareBook(b, b.sharePw), '공유 내용을 갱신했습니다.'));
  $('#sh-pw') && ($('#sh-pw').onclick = async () => {
    const pw = await modal({ title: '새 비밀번호', html: '<label class="f"><input id="npw" type="password" autocomplete="new-password"></label>', buttons: [{ label: '취소', value: null }, { label: '바꾸기', value: bg => $('#npw', bg).value, cls: 'primary' }] });
    if (pw == null) return; if (pw.length < 4) return toast('4자 이상 넣어 주세요.');
    busy(() => shareBook(b, pw), '비밀번호를 바꿨습니다. 구역원에게 새 비밀번호를 알려 주세요.');
  });
  $('#sh-copy') && ($('#sh-copy').onclick = async () => { try { await navigator.clipboard.writeText(guide); toast('복사했습니다. 단톡방에 붙여 넣으세요.'); } catch { toast('문구를 길게 눌러 복사해 주세요.'); } });
  $('#sh-stop') && ($('#sh-stop').onclick = async () => {
    if (!(await confirmBox('공유를 멈출까요?', '올라간 공유 파일을 지웁니다. 이미 받은 사람의 휴대폰에 있는 사본은 남습니다.', '멈추기', true))) return;
    busy(() => unshareBook(b), '공유를 멈췄습니다.');
  });
}

/* ----- 주소록 설정 ----- */
function viewBookMenu(b) {
  const ro = !!b.sharedFrom;
  app.innerHTML = `<div class="wrap pad">
    <div class="top"><div class="t"><small>${esc(bookTitle(b))}</small><h1>설정</h1></div></div>
    ${ro ? `<p class="help">공유받은 주소록입니다. 내용은 구역 관리자가 고치고, 이 휴대폰은 자동으로 새 내용을 받습니다.</p>` : `
    <div class="section-t">주소록 이름</div>${titleFields(b)}<button class="btn block" id="t-save">이름 저장</button>
    <div class="section-t">파일 추가</div>
    <p class="help" style="margin-top:0">다른 파일의 사람들을 이 주소록에 더합니다.</p>
    <button class="btn block" id="add-file">파일에서 사람 더하기</button>`}
    <div class="section-t">내보내기</div>
    <div class="stack"><button class="btn block" id="ex-xlsx">엑셀로 내보내기</button>
    <button class="btn block" id="ex-json">백업 파일 저장 (사진 포함)</button></div>
    <div class="section-t">기타</div>
    <div class="stack"><button class="btn block" data-go="#/">주소록 목록</button>
    <button class="btn block" data-go="#/settings">앱 설정</button>
    <button class="btn danger block" id="rm">${ro ? '이 휴대폰에서 지우기' : '이 주소록 삭제'}</button></div>
    <input type="file" id="file" hidden accept=".xlsx,.xls,.xlsm,.csv,.pdf,.json,image/*">
    <div style="height:100px"></div>${tabbar(b, '설정')}</div>`;
  bindGo(); bindTabbar(b);
  if (!ro) {
    bindTitlePreview();
    $('#t-save').onclick = async () => { Object.assign(b, readTitleFields()); await saveBook(b); toast('저장했습니다.'); render(); };
    $('#add-file').onclick = () => $('#file').click();
    $('#file').onchange = e => { const f = e.target.files[0]; if (f) startImport(f, b.id); };
  }
  $('#ex-xlsx').onclick = () => exportXlsx(b);
  $('#ex-json').onclick = () => exportJson(b);
  $('#rm').onclick = async () => {
    if (!(await confirmBox(ro ? '이 휴대폰에서 지울까요?' : '주소록을 삭제할까요?', ro ? '다시 보려면 내 번호로 찾기에서 열면 됩니다.' : '이 휴대폰에서 주소록과 사진이 모두 지워집니다. 필요하면 먼저 백업 파일을 저장해 두세요.', '삭제', true))) return;
    await DB.del(b.id); await loadBooks(); LS.del('lastBook'); go('#/');
  };
}

/* ----- 앱 설정 (관리자 연결) ----- */
function viewSettings() {
  const c = ghConf();
  app.innerHTML = `<div class="wrap pad">
    <button class="back" id="bk">‹ 뒤로</button>
    <div class="top"><div class="t"><h1>앱 설정</h1></div></div>
    <div class="section-t">관리자 연결 (공유하는 사람만)</div>
    <p class="help" style="margin-top:0">구역 주소록을 공유하려면 GitHub 토큰이 필요합니다. 토큰은 이 휴대폰에만 저장됩니다. 주소록을 받기만 하는 사람은 넣지 않아도 됩니다.</p>
    <div class="hrow"><label class="f"><span>계정</span><input id="g-owner" value="${esc(c.owner || '')}" autocapitalize="off"></label>
    <label class="f"><span>저장소</span><input id="g-repo" value="${esc(c.repo || '')}" autocapitalize="off"></label></div>
    <label class="f"><span>토큰</span><input id="g-token" type="password" placeholder="${c.token ? '저장됨 (바꾸려면 새로 입력)' : 'github_pat_...'}" autocomplete="off"></label>
    <div class="stack"><button class="btn primary block" id="g-save">저장하고 연결 확인</button>
    ${c.token ? '<button class="btn danger block" id="g-del">토큰 지우기</button>' : ''}</div>
    <div class="section-t">이 앱에 대해</div>
    <p class="help">주소록은 이 휴대폰 안에만 저장되고 서버로 보내지 않습니다. 공유할 때만 비밀번호로 잠근 파일을 올립니다. 사진·PDF 글자 인식도 휴대폰 안에서 합니다.</p></div>`;
  $('#bk').onclick = () => history.length > 1 ? history.back() : go('#/');
  $('#g-save').onclick = async () => {
    const n = { owner: $('#g-owner').value.trim(), repo: $('#g-repo').value.trim(), token: $('#g-token').value.trim() || c.token };
    LS.set('gh', n);
    try {
      const r = await fetch(`https://api.github.com/repos/${n.owner}/${n.repo}`, { headers: { Authorization: `Bearer ${n.token}`, Accept: 'application/vnd.github+json' } });
      if (!r.ok) throw new Error(`연결 실패 (${r.status}). 계정·저장소 이름과 토큰을 확인해 주세요.`);
      const j = await r.json();
      if (!j.permissions?.push) throw new Error('토큰에 쓰기 권한이 없습니다. Contents를 Read and write로 만들어 주세요.');
      toast('연결됐습니다.'); render();
    } catch (e) { toast(e.message, 4500); }
  };
  $('#g-del') && ($('#g-del').onclick = () => { const n = ghConf(); delete n.token; LS.set('gh', n); toast('토큰을 지웠습니다.'); render(); });
}

/* ----- 내 번호로 찾기 (구역원) ----- */
function viewFind() {
  app.innerHTML = `<div class="wrap pad">
    <button class="back" data-go="#/">‹ 목록</button>
    <div class="top"><div class="t"><h1>공유 주소록 찾기</h1></div></div>
    <p class="help">내 휴대폰 번호를 넣으면 내가 들어 있는 구역 주소록만 보입니다. 번호는 저장하거나 보내지 않습니다.</p>
    <label class="f"><span>내 휴대폰 번호</span><input id="my" inputmode="tel" placeholder="010-0000-0000" value="${esc(LS.get('myPhone', ''))}"></label>
    <button class="btn primary block" id="go">찾기</button>
    <div class="progress" id="prog" hidden><i></i></div>
    <div id="res" class="stack" style="margin-top:16px"></div></div>`;
  bindGo();
  $('#go').onclick = async () => {
    const my = digits($('#my').value); if (my.length < 10) return toast('휴대폰 번호를 정확히 넣어 주세요.');
    LS.set('myPhone', fmtPhone(my));
    $('#prog').hidden = false; $('#res').innerHTML = '';
    try {
      const idx = await fetchSharedIndex(); const books = idx.books || []; const found = [];
      for (let i = 0; i < books.length; i++) {
        $('#prog i').style.width = `${Math.round((i + 1) / books.length * 100)}%`;
        const h = await phoneHash(my, books[i].salt); if (books[i].hashes.includes(h)) found.push(books[i]);
      }
      $('#prog').hidden = true;
      if (!found.length) { $('#res').innerHTML = `<div class="empty">이 번호가 들어 있는 공유 주소록이 없습니다.<br>구역 관리자에게 번호가 맞는지 물어보세요.</div>`; return; }
      $('#res').innerHTML = found.map(x => `<button class="bookcard" data-id="${x.id}"><div class="ic">${ICON.books}</div><div><b>${esc(x.title)}</b><span class="sub">${x.count}명 · 비밀번호 필요</span></div></button>`).join('');
      $$('#res .bookcard').forEach(btn => btn.onclick = () => openShared(found.find(x => x.id === btn.dataset.id)));
    } catch (e) { $('#prog').hidden = true; toast(e.message, 3500); }
  };
}
async function openShared(meta) {
  const existing = (cache.books || []).find(b => b.sharedFrom === meta.id);
  const pw = await modal({ title: meta.title, body: '구역에서 받은 비밀번호를 넣어 주세요. 한 번 넣으면 이 휴대폰에 기억됩니다.', html: '<label class="f"><input id="spw" type="password" autocomplete="current-password"></label>', buttons: [{ label: '취소', value: null }, { label: '열기', value: bg => $('#spw', bg).value, cls: 'primary' }] });
  if (!pw) return;
  toast('여는 중…');
  try {
    const pkg = await fetchSharedBook(meta.id);
    let data; try { data = await decryptJSON(pkg, pw); } catch { return toast('비밀번호가 맞지 않습니다.', 3000); }
    const b = existing || { id: uid(), sharedFrom: meta.id, createdAt: Date.now() };
    Object.assign(b, { church: data.church, district: data.district, group: data.group, people: data.people, families: data.families, password: pw, remoteUpdatedAt: meta.updatedAt });
    await saveBook(b); toast('주소록을 받았습니다.'); go(`#/b/${b.id}`);
  } catch (e) { toast(e.message, 3500); }
}

/* ---------------- 내보내기 ---------------- */
const EXPORT_COLS = [['가족', null], ['관계', 'relation'], ['성명', 'name'], ['성별', 'gender'], ['호칭', 'title'], ['교제구분', 'group'], ['교회내직분', 'role'], ['봉사부서', 'dept'], ['구원일', 'salvation'], ['생년월일', 'birth'], ['휴대폰', 'phone'], ['집전화', 'home'], ['집주소', 'address'], ['상세주소', 'address2'], ['직장명', 'job'], ['직장전화', 'jobTel'], ['비고', 'note']];
async function deliverFile(blob, name) {
  const file = new File([blob], name, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: name }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}
function exportXlsx(b) {
  const rows = [EXPORT_COLS.map(c => c[0])];
  const fams = b.families.map(f => familyMembers(b, f.id)).filter(m => m.length);
  fams.forEach((mem, i) => mem.forEach((p, j) => rows.push(EXPORT_COLS.map(([, k]) => k ? (p[k] || '') : (j === 0 ? i + 1 : '')))));
  const ws = XLSX.utils.aoa_to_sheet(rows); ws['!cols'] = EXPORT_COLS.map(([l]) => ({ wch: l === '집주소' ? 34 : l === '휴대폰' ? 15 : 10 }));
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, '주소록');
  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  deliverFile(new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `${bookTitle(b)}.xlsx`);
}
function exportJson(b) {
  const data = { app: 'guyeok-juso', v: 1, book: { church: b.church, district: b.district, group: b.group, people: b.people, families: b.families } };
  deliverFile(new Blob([JSON.stringify(data)], { type: 'application/json' }), `${bookTitle(b)}_백업.json`);
}

/* ---------------- 가져오기 ---------------- */
function loadScript(src) {
  return new Promise((res, rej) => { if ($(`script[src="${src}"]`)) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('필요한 기능을 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.')); document.head.appendChild(s); });
}
async function resizeImage(src, max = 360) {
  const url = typeof src === 'string' ? src : URL.createObjectURL(src);
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
  if (typeof src !== 'string') URL.revokeObjectURL(url);
  return c.toDataURL('image/jpeg', 0.82);
}

function inferTitle(text) {
  const t = { church: LS.get('lastChurch', ''), district: '', group: '' };
  const m1 = text.match(/([가-힣A-Za-z]+)\s*교구/); if (m1 && m1[1] !== '교구') t.district = m1[1].replace(/^\d+년?/, '');
  const m2 = text.match(/(\d{2,4})\s*구역/); if (m2) t.group = m2[1];
  const m3 = text.match(/([가-힣]{1,10}교회)/); if (m3) t.church = m3[1];
  return t;
}

/* 표 머리말 → 항목 */
const HEAD = [
  ['no', /^(번호|순번|no\.?)$/i], ['basis', /^기준$/], ['photo', /사진/], ['relation', /^관계/], ['name', /^(성명|이름|성함)$/],
  ['gender', /^성별$/], ['title', /^호칭$/], ['group', /교제구분/], ['role', /직분/], ['dept', /봉사부서|부서/],
  ['salvation', /구원/], ['birth', /생년월일|생일/], ['address2', /상세주소/], ['address', /주소/],
  ['home', /집전화|자택전화|^자택$/], ['jobTel', /직장전화/], ['phone', /휴대폰|핸드폰|휴대전화|연락처|전화번호|^hp$|^전화$/i],
  ['job', /직장/], ['note', /비고|메모/], ['district', /^교구$/]
];
function headField(text) {
  const t = String(text || '').replace(/\s+/g, '').replace(/\(.*?\)/g, '');
  if (!t || t.length > 14) return null;
  for (const [k, re] of HEAD) if (re.test(t)) return k;
  return null;
}
const SKIP_NAMES = /^(이름|성명|성함|사진|휴대폰|합계|계|명단|비고|항목설명)$/;
/* rows: 문자열 2차원 배열. 반환: { people:[{...fields, _row, _block}], blocks, score } */
function parseTable(rows) {
  let hr = -1, cols = null;
  for (let r = 0; r < Math.min(rows.length, 40); r++) {
    const f = (rows[r] || []).map(headField);
    if (f.includes('name') && (f.includes('phone') || f.includes('relation') || f.includes('address'))) { hr = r; cols = f; break; }
  }
  if (hr < 0) return null;
  // 같은 머리말이 반복되면 여러 칸 묶음(2단 명단 등)
  const firstCol = cols.findIndex(Boolean); const firstField = cols[firstCol];
  let starts = cols.map((f, i) => f === firstField ? i : -1).filter(i => i >= 0);
  const nameCols = cols.map((f, i) => f === 'name' ? i : -1).filter(i => i >= 0);
  if (starts.length !== nameCols.length) starts = nameCols.map((c, i) => i === 0 ? 0 : Math.floor((nameCols[i - 1] + c) / 2) + 1);
  const blocks = starts.map((s, i) => ({ start: s, end: (starts[i + 1] ?? cols.length) - 1, map: {} }));
  cols.forEach((f, c) => { if (!f) return; const bl = blocks.filter(b => c >= b.start && c <= b.end)[0] || blocks[0]; if (!(f in bl.map)) bl.map[f] = c; });
  const people = [];
  for (let r = hr + 1; r < rows.length; r++) {
    const row = rows[r] || [];
    if (String(row[0] || '').replace(/\s/g, '') === '항목설명') continue;
    blocks.forEach((bl, bi) => {
      const get = k => bl.map[k] != null ? String(row[bl.map[k]] ?? '').trim() : '';
      let name = get('name').replace(/\s+/g, ' ');
      if (!name || SKIP_NAMES.test(name.replace(/\s/g, '')) || name.length > 20 || /^\d+$/.test(name)) return;
      const p = { _row: r, _block: bi };
      for (const k of Object.keys(bl.map)) p[k] = get(k).replace(/\s*\n\s*/g, ' ');
      p.name = name;
      if (p.phone) p.phone = fmtPhone(p.phone.split(/[,/]/)[0]);
      if (p.home) p.home = fmtPhone(p.home);
      people.push(p);
    });
  }
  const fieldCount = Object.keys(blocks[0].map).length;
  return { people, blocks, hr, score: people.length * (fieldCount + 1) };
}

/* 가족 묶기 */
function assignFamilies(people, multiBlock) {
  const families = []; let cur = null;
  const hasMarkers = people.some(p => p.no || /대표/.test(p.basis || '') || /^본인|세대주/.test(p.relation || ''));
  const newFam = () => { cur = { id: uid(), order: families.length }; families.push(cur); return cur; };
  if (hasMarkers && !multiBlock) {
    people.forEach(p => {
      if (!cur || p.no || /대표/.test(p.basis || '') || /^(본인|세대주)/.test(p.relation || '')) newFam();
      p.familyId = cur.id;
    });
  } else if (multiBlock) {
    const byRow = {}; people.forEach(p => { (byRow[p._row] ||= []).push(p); });
    Object.keys(byRow).sort((a, b) => a - b).forEach(r => { const f = newFam(); byRow[r].forEach(p => p.familyId = f.id); });
  } else {
    people.forEach(p => { if (!cur || !p.relation || /^(본인|세대주)/.test(p.relation)) newFam(); p.familyId = cur.id; });
  }
  const cnt = {}; people.forEach(p => { p.order = cnt[p.familyId] = (cnt[p.familyId] ?? -1) + 1; });
  return families;
}

/* 엑셀 그림 추출: {row,col,blob} */
async function xlsxImages(buf, sheetIndex) {
  const zip = await JSZip.loadAsync(buf);
  const P = new DOMParser();
  const xml = async p => { const f = zip.file(p); return f ? P.parseFromString(await f.async('string'), 'application/xml') : null; };
  const rels = async p => { const d = await xml(p); const m = {}; if (d) [...d.getElementsByTagName('Relationship')].forEach(r => m[r.getAttribute('Id')] = r.getAttribute('Target')); return m; };
  const resolve = (base, t) => { if (t.startsWith('/')) return t.slice(1); const parts = base.split('/'); parts.pop(); for (const s of t.split('/')) { if (s === '..') parts.pop(); else if (s !== '.') parts.push(s); } return parts.join('/'); };
  const wbx = await xml('xl/workbook.xml'); if (!wbx) return [];
  const sheets = [...wbx.getElementsByTagName('sheet')];
  const sh = sheets[sheetIndex]; if (!sh) return [];
  const rid = sh.getAttribute('r:id') || sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
  const wbRels = await rels('xl/_rels/workbook.xml.rels');
  const sheetPath = resolve('xl/workbook.xml', wbRels[rid]);
  const sRels = await rels(sheetPath.replace(/([^/]+)$/, '_rels/$1.rels'));
  const drawingTarget = Object.values(sRels).find(t => /drawings\/drawing/.test(t)); if (!drawingTarget) return [];
  const drawingPath = resolve(sheetPath, drawingTarget);
  const dRels = await rels(drawingPath.replace(/([^/]+)$/, '_rels/$1.rels'));
  const d = await xml(drawingPath); if (!d) return [];
  const out = [];
  const anchors = [...d.documentElement.children].filter(e => /Anchor$/.test(e.localName));
  for (const a of anchors) {
    const from = [...a.children].find(e => e.localName === 'from'); if (!from) continue;
    const val = n => +([...from.children].find(e => e.localName === n)?.textContent || 0);
    const blip = a.getElementsByTagNameNS('*', 'blip')[0]; if (!blip) continue;
    const emb = blip.getAttribute('r:embed') || blip.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'embed');
    const target = dRels[emb]; if (!target) continue;
    const f = zip.file(resolve(drawingPath, target)); if (!f) continue;
    const ext = target.split('.').pop().toLowerCase();
    const blob = new Blob([await f.async('uint8array')], { type: ext === 'png' ? 'image/png' : ext === 'gif' ? 'image/gif' : 'image/jpeg' });
    out.push({ row: val('row'), col: val('col'), rowOff: val('rowOff'), blob });
  }
  return out;
}

async function importSheet(file) {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  let best = null;
  wb.SheetNames.forEach((n, i) => {
    const ws = wb.Sheets[n]; if (!ws['!ref']) return;
    const rng = XLSX.utils.decode_range(ws['!ref']);
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '', blankrows: true });
    const res = parseTable(rows); if (!res || !res.people.length) return;
    if (!best || res.score > best.res.score) best = { res, i, n, rng, rows };
  });
  if (!best) throw new Error('표에서 "성명/이름"과 "휴대폰" 칸을 찾지 못했습니다. 첫 줄에 머리말이 있는지 확인해 주세요.');
  const { res, i, rng, rows } = best;
  const titleText = file.name + ' ' + best.n + ' ' + rows.slice(0, Math.max(res.hr, 3)).flat().join(' ');
  if (/\.xls[xm]$/i.test(file.name)) {
    try {
      const imgs = await xlsxImages(buf, i);
      for (const p of res.people) {
        const bl = res.blocks[p._block]; const absRow = p._row + rng.s.r;
        const pc = bl.map.photo != null ? bl.map.photo + rng.s.c : null;
        const lo = bl.start + rng.s.c, hi = bl.end + rng.s.c;
        let cand = imgs.filter(m => !m.used && m.row === absRow && m.col >= lo && m.col <= hi);
        if (!cand.length && pc != null) cand = imgs.filter(m => !m.used && m.row === absRow && Math.abs(m.col - pc) <= 1);
        if (cand.length) { cand.sort((a, b) => Math.abs(a.col - (pc ?? a.col)) - Math.abs(b.col - (pc ?? b.col))); cand[0].used = true; p.photo = await resizeImage(cand[0].blob, 360); }
      }
    } catch (e) { console.warn('사진 추출 실패', e); }
  }
  const families = assignFamilies(res.people, res.blocks.length > 1);
  return { title: inferTitle(titleText), people: res.people, families, sources: [] };
}

/* 글자 조각(x,y,w,str; y는 아래로 증가) → 줄 */
function itemsToLines(items, tol) {
  const sorted = items.filter(it => it.str.trim()).sort((a, b) => a.y - b.y);
  const lines = [];
  for (const it of sorted) {
    const L = lines[lines.length - 1];
    if (L && Math.abs(L.y - it.y) <= tol) { L.items.push(it); L.y = (L.y * (L.items.length - 1) + it.y) / L.items.length; }
    else lines.push({ y: it.y, items: [it] });
  }
  lines.forEach(L => L.items.sort((a, b) => a.x - b.x));
  return lines;
}
/* 줄 → 칸(간격이 크면 나눔) */
function lineCells(L, gap) {
  const cells = []; let cur = null;
  const phoneish = t => /^[\d\-.()\s]{4,}$/.test(t.trim());
  for (const it of L.items) {
    if (cur && it.x - (cur.x + cur.w) <= gap && phoneish(it.str) === phoneish(cur.str)) { cur.str += (it.x - (cur.x + cur.w) > gap / 4 ? ' ' : '') + it.str; cur.w = it.x + it.w - cur.x; }
    else { cur = { x: it.x, w: it.w, str: it.str }; cells.push(cur); }
  }
  return cells;
}
/* 줄들을 머리말 기준 열로 맞춰 2차원 표로 */
function linesToTable(lines, gap) {
  const cellLines = lines.map(L => lineCells(L, gap));
  const hi = cellLines.findIndex(cs => { const f = cs.map(c => headField(c.str)); return f.includes('name') && (f.includes('phone') || f.includes('relation')); });
  if (hi < 0) return null;
  const anchors = cellLines[hi].map(c => c.x + c.w / 2);
  return cellLines.slice(hi).map(cs => {
    const row = anchors.map(() => '');
    cs.forEach(c => { const cx = c.x + c.w / 2; let k = 0, d = Infinity; anchors.forEach((a, i) => { const dd = Math.abs(a - cx); if (dd < d) { d = dd; k = i; } }); row[k] = row[k] ? row[k] + ' ' + c.str : c.str; });
    return row;
  });
}
const PHONE_RE = /(01[016789])[\s.\-)]*(\d{3,4})[\s.\-]*(\d{4})/g;
const NOT_NAME = /^(성명|이름|사진|휴대폰|전화|연락처|구역|교구|교회|주소록|번호|관계|본인|처|남편|자녀|형제|자매|집사|목사|성도)$/;
function textLinesToPeople(lineTexts) {
  const people = [];
  lineTexts.forEach((line, li) => {
    let last = 0, m; PHONE_RE.lastIndex = 0; let found = false;
    while ((m = PHONE_RE.exec(line))) {
      found = true;
      const seg = line.slice(last, m.index).replace(/(^|\s)([가-힣])\s(?=[가-힣](\s|$))/g, '$1$2').replace(/(^|\s)([가-힣]{2})\s(?=[가-힣](\s|$))/g, '$1$2');
      const names = (seg.match(/[가-힣]{2,4}/g) || []).filter(n => !NOT_NAME.test(n));
      people.push({ name: names[names.length - 1] || '', phone: fmtPhone(m[1] + m[2] + m[3]), _row: li });
      last = m.index + m[0].length;
    }
    if (!found) {
      const toks = line.trim().split(/\s+/);
      if (toks.length && toks.length <= 6 && toks.every(t => /^[가-힣]{2,4}$/.test(t) && !NOT_NAME.test(t))) toks.forEach(n => people.push({ name: n, phone: '', _row: li }));
    }
  });
  return people.filter(p => p.name || p.phone);
}
function peopleFromLines(lines, gap) {
  const good = ps => ps.filter(p => p.name && digits(p.phone).length >= 9).length;
  const free = { people: textLinesToPeople(lines.map(L => L.items.map(i => i.str).join(' '))), multi: true };
  const table = linesToTable(lines, gap);
  if (table) { const res = parseTable(table); if (res && res.people.length && good(res.people) >= good(free.people)) return { people: res.people, multi: res.blocks.length > 1 }; }
  return free;
}

async function ocrImage(srcUrl, onProgress) {
  await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js');
  const r = await Tesseract.recognize(srcUrl, 'kor+eng', { logger: m => { if (m.status === 'recognizing text') onProgress?.(m.progress); } });
  const words = (r.data.words || []).map(w => ({ str: w.text, x: w.bbox.x0, y: (w.bbox.y0 + w.bbox.y1) / 2, w: w.bbox.x1 - w.bbox.x0, h: w.bbox.y1 - w.bbox.y0 }));
  const hAvg = words.length ? words.reduce((s, w) => s + w.h, 0) / words.length : 20;
  return itemsToLines(words, hAvg * 0.6).map(L => ({ ...L, _h: hAvg }));
}

async function importImage(file, prog) {
  const url = await resizeImage(file, 2200);
  prog('글자를 읽는 중… (처음엔 인식 데이터를 받느라 조금 걸립니다)', 0.05);
  const lines = await ocrImage(url, p => prog(`글자를 읽는 중… ${Math.round(p * 100)}%`, p));
  const hAvg = lines[0]?._h || 20;
  const { people, multi } = peopleFromLines(lines, hAvg * 1.6);
  const families = assignFamilies(people, multi);
  return { title: inferTitle(file.name + ' ' + lines.slice(0, 4).map(L => L.items.map(i => i.str).join(' ')).join(' ')), people, families, sources: [url] };
}

async function importPdf(file, prog) {
  await loadScript('vendor/pdf.min.js');
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';
  const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  const all = []; const sources = []; let headText = '';
  let multi = false;
  for (let n = 1; n <= Math.min(pdf.numPages, 15); n++) {
    prog(`${n}/${pdf.numPages}쪽 읽는 중…`, n / pdf.numPages);
    const page = await pdf.getPage(n);
    const vp = page.getViewport({ scale: 2 });
    const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
    await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
    const img = c.toDataURL('image/jpeg', 0.85); sources.push(img);
    const tc = await page.getTextContent();
    const items = tc.items.filter(i => i.str && i.str.trim()).map(i => ({ str: i.str, x: i.transform[4], y: -i.transform[5], w: i.width, h: Math.abs(i.transform[3]) || 10 }));
    let lines, gap;
    if (items.map(i => i.str).join('').length > 20) {
      const hAvg = items.reduce((s, i) => s + i.h, 0) / items.length;
      lines = itemsToLines(items, hAvg * 0.5); gap = hAvg * 1.2;
    } else {
      prog(`${n}쪽 글자 인식 중… (스캔 문서)`, n / pdf.numPages);
      lines = await ocrImage(img); gap = (lines[0]?._h || 20) * 1.6;
    }
    if (n === 1) headText = lines.slice(0, 4).map(L => L.items.map(i => i.str).join(' ')).join(' ');
    const r = peopleFromLines(lines, gap); multi = multi || r.multi;
    r.people.forEach(p => { p._row = `${n}-${p._row}`; all.push(p); });
  }
  const families = assignFamilies(all, multi);
  return { title: inferTitle(file.name + ' ' + headText), people: all, families, sources };
}

async function importJson(file) {
  const d = JSON.parse(await file.text());
  const bk = d.book || d; if (!Array.isArray(bk.people)) throw new Error('백업 파일 형식이 아닙니다.');
  return { title: { church: bk.church || '', district: bk.district || '', group: bk.group || '' }, people: bk.people, families: bk.families || [], sources: [], fromBackup: true };
}

async function startImport(file, intoBookId) {
  app.innerHTML = `<div class="wrap pad"><div class="top"><div class="t"><small>${esc(file.name)}</small><h1>읽는 중…</h1></div></div>
    <p class="help" id="pmsg">파일을 살펴보고 있습니다.</p><div class="progress"><i id="pbar" style="width:8%"></i></div></div>`;
  const prog = (m, p) => { $('#pmsg') && ($('#pmsg').textContent = m); $('#pbar') && ($('#pbar').style.width = `${Math.max(8, Math.round(p * 100))}%`); };
  try {
    const n = file.name.toLowerCase(); let r;
    if (/\.(xlsx|xlsm|xls|csv)$/.test(n)) r = await importSheet(file);
    else if (/\.pdf$/.test(n) || file.type === 'application/pdf') r = await importPdf(file, prog);
    else if (/\.json$/.test(n)) r = await importJson(file);
    else if (file.type.startsWith('image/') || /\.(jpe?g|png|heic|webp)$/.test(n)) r = await importImage(file, prog);
    else throw new Error('엑셀, PDF, 사진, 백업(json) 파일만 읽을 수 있습니다.');
    r.intoBookId = intoBookId || null;
    // 가족 번호(검토 화면용)
    const famNo = {}; r.families.forEach((f, i) => famNo[f.id] = i + 1);
    r.rows = r.people.map(p => ({ ...p, id: p.id || uid(), fam: famNo[p.familyId] || 1 }));
    ui.pending = r; go('#/import');
  } catch (e) {
    console.error(e);
    app.innerHTML = `<div class="wrap pad"><div class="top"><div class="t"><h1>읽지 못했습니다</h1></div></div><p class="help">${esc(e.message)}</p><button class="btn block" onclick="location.hash='#/'">처음으로</button></div>`;
  }
}

/* ----- 검토 화면 ----- */
function viewImport() {
  const r = ui.pending; if (!r) return go('#/');
  const into = r.intoBookId && getBook(r.intoBookId);
  const withPhoto = r.rows.filter(x => x.photo).length;
  app.innerHTML = `<div class="wrap pad">
    <button class="back" id="cancel">‹ 취소</button>
    <div class="top"><div class="t"><small>읽은 내용 확인</small><h1>${r.rows.length}명을 찾았습니다</h1></div></div>
    <p class="help">틀린 곳은 표에서 바로 고치세요. 같은 "가족" 번호끼리 한 가족으로 묶이고, 위에 있는 사람이 대표입니다.${r.sources.length ? ' 사진 칸을 누르면 원본에서 얼굴 부분을 잘라 넣을 수 있습니다.' : ''}${withPhoto ? ` 사진 ${withPhoto}장을 찾았습니다.` : ''}</p>
    ${into ? `<p class="help"><b>${esc(bookTitle(into))}</b>에 더합니다.</p>` : titleFields(r.title)}
    <div class="tablewrap"><table class="review-t"><thead><tr><th>사진</th><th style="min-width:80px">이름</th><th style="min-width:130px">휴대폰</th><th style="min-width:56px">관계</th><th style="min-width:56px">가족</th><th></th></tr></thead>
    <tbody id="rt"></tbody></table></div>
    <div class="hrow" style="margin:10px 0"><button class="btn" id="addrow">＋ 줄 추가</button></div>
    <button class="btn primary block" id="save">이대로 저장</button>
    <input type="file" id="rphoto" accept="image/*" hidden>
    <div style="height:40px"></div></div>`;
  if (!into) bindTitlePreview();
  const tb = $('#rt');
  const draw = () => {
    tb.innerHTML = r.rows.map((p, i) => `<tr data-i="${i}">
      <td><button class="thumb" data-ph="${i}" aria-label="사진">${p.photo ? `<img src="${p.photo}" alt="">` : '＋'}</button></td>
      <td><input data-k="name" value="${esc(p.name)}"></td><td><input data-k="phone" value="${esc(p.phone)}" inputmode="tel"></td>
      <td><input data-k="relation" value="${esc(p.relation || '')}"></td><td><input data-k="fam" style="text-align:center" value="${esc(p.fam)}" inputmode="numeric"></td>
      <td><button class="x" data-del="${i}" aria-label="줄 삭제">×</button></td></tr>`).join('');
  };
  draw();
  tb.addEventListener('input', e => { const tr = e.target.closest('tr'); const k = e.target.dataset.k; if (tr && k) r.rows[+tr.dataset.i][k] = e.target.value; });
  tb.addEventListener('click', async e => {
    const d = e.target.closest('[data-del]'); if (d) { r.rows.splice(+d.dataset.del, 1); draw(); return; }
    const ph = e.target.closest('[data-ph]'); if (!ph) return;
    const i = +ph.dataset.ph;
    let choice = 'file';
    if (r.sources.length || r.rows[i].photo) {
      choice = await modal({ title: `${r.rows[i].name || '이 사람'} 사진`, center: false, buttons: [
        ...(r.sources.length ? [{ label: '원본에서 자르기', value: 'crop', cls: 'primary' }] : []), { label: '사진 고르기', value: 'file' }, ...(r.rows[i].photo ? [{ label: '빼기', value: 'remove', cls: 'danger' }] : [])] });
    }
    if (choice === 'crop') { const url = await cropFromSources(r.sources); if (url) { r.rows[i].photo = url; draw(); } }
    else if (choice === 'remove') { r.rows[i].photo = ''; draw(); }
    else if (choice === 'file') { const inp = $('#rphoto'); inp.value = ''; inp.onchange = async ev => { const f = ev.target.files[0]; if (f) { r.rows[i].photo = await resizeImage(f, 360); draw(); } }; inp.click(); }
  });
  $('#addrow').onclick = () => { r.rows.push({ id: uid(), name: '', phone: '', relation: '', fam: (Math.max(0, ...r.rows.map(x => +x.fam || 0)) + 1) }); draw(); $$('#rt tr:last-child input')[0]?.focus(); };
  $('#cancel').onclick = () => { ui.pending = null; go(r.intoBookId ? `#/b/${r.intoBookId}` : '#/'); };
  $('#save').onclick = async () => {
    const rows = r.rows.filter(p => (p.name || '').trim());
    if (!rows.length) return toast('저장할 사람이 없습니다.');
    const famMap = {}; const families = [];
    rows.forEach(p => { const k = String(p.fam || '').trim() || uid(); if (!famMap[k]) { famMap[k] = { id: uid(), order: families.length }; families.push(famMap[k]); } p.familyId = famMap[k].id; });
    const cnt = {};
    const people = rows.map(p => { const o = { ...p }; delete o.fam; delete o._row; delete o._block; delete o.no; delete o.basis; delete o.district; o.name = o.name.trim(); o.phone = fmtPhone(o.phone); o.order = cnt[o.familyId] = (cnt[o.familyId] ?? -1) + 1; return o; });
    let b;
    if (into) { b = into; const base = b.families.length; families.forEach((f, i) => f.order = base + i); b.families.push(...families); b.people.push(...people); }
    else { const t = readTitleFields(); LS.set('lastChurch', t.church); b = { id: uid(), ...t, people, families, createdAt: Date.now() }; }
    normalizeBook(b); await saveBook(b); ui.pending = null; toast(`${people.length}명을 저장했습니다.`); go(`#/b/${b.id}`);
  };
}

/* 원본 이미지에서 손가락으로 영역 잘라내기 */
function cropFromSources(sources) {
  return new Promise(resolve => {
    let page = 0, rect = null;
    const bg = document.createElement('div'); bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal"><h2>얼굴 부분을 손가락으로 그어 주세요</h2>
      ${sources.length > 1 ? `<div class="seg" id="pg">${sources.map((_, i) => `<button data-p="${i}" class="${i ? '' : 'on'}">${i + 1}쪽</button>`).join('')}</div>` : ''}
      <div class="cropwrap"><div class="crop-area" id="ca"><img id="ci" src="${sources[0]}" alt="원본" draggable="false"><div class="crop-rect" id="cr" hidden></div></div></div>
      <div class="hrow" style="margin-top:12px"><button class="btn" id="cx">취소</button><button class="btn primary" id="ok" disabled>이 부분 사용</button></div></div>`;
    $('#modal-root').appendChild(bg);
    const ca = $('#ca', bg), cr = $('#cr', bg), ci = $('#ci', bg);
    let st = null;
    const pos = e => { const b = ca.getBoundingClientRect(); return { x: Math.max(0, Math.min(b.width, e.clientX - b.left)), y: Math.max(0, Math.min(b.height, e.clientY - b.top)) }; };
    ca.addEventListener('pointerdown', e => { st = pos(e); ca.setPointerCapture(e.pointerId); rect = null; cr.hidden = true; e.preventDefault(); });
    ca.addEventListener('pointermove', e => {
      if (!st) return; const p = pos(e);
      rect = { x: Math.min(st.x, p.x), y: Math.min(st.y, p.y), w: Math.abs(p.x - st.x), h: Math.abs(p.y - st.y) };
      Object.assign(cr.style, { left: rect.x + 'px', top: rect.y + 'px', width: rect.w + 'px', height: rect.h + 'px' }); cr.hidden = false;
    });
    ca.addEventListener('pointerup', () => { st = null; $('#ok', bg).disabled = !(rect && rect.w > 8 && rect.h > 8); });
    $$('#pg button', bg).forEach(b => b.onclick = () => { page = +b.dataset.p; ci.src = sources[page]; rect = null; cr.hidden = true; $('#ok', bg).disabled = true; $$('#pg button', bg).forEach(x => x.classList.toggle('on', x === b)); });
    $('#cx', bg).onclick = () => { bg.remove(); resolve(null); };
    $('#ok', bg).onclick = async () => {
      const s = ci.naturalWidth / ci.clientWidth;
      const c = document.createElement('canvas'); c.width = Math.round(rect.w * s); c.height = Math.round(rect.h * s);
      c.getContext('2d').drawImage(ci, rect.x * s, rect.y * s, rect.w * s, rect.h * s, 0, 0, c.width, c.height);
      const url = await resizeImage(c.toDataURL('image/jpeg', 0.9), 360);
      bg.remove(); resolve(url);
    };
  });
}

/* ---------------- 시작 ---------------- */
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
render();

/* 테스트용 노출 */
window.__juso = { parseTable, assignFamilies, encryptJSON, decryptJSON, phoneHash, textLinesToPeople, inferTitle, DB, loadBooks };
