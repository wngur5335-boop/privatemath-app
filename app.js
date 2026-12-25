/* 프라이빗수학 앱 화면 */
{
const S = PMStore.create();
const $app = document.getElementById('app');
const LOGO = window.PM_LOGO || 'logo.png';
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CIRC = ['①', '②', '③', '④', '⑤'];
const pad2 = (n) => String(n).padStart(2, '0');
const monthOf = (iso) => { const d = new Date(iso); return d.getFullYear() + '-' + pad2(d.getMonth() + 1); };
const thisMonth = () => monthOf(new Date().toISOString());
const prevMonth = (m) => { const [y, mm] = m.split('-').map(Number); const d = new Date(y, mm - 2, 1); return d.getFullYear() + '-' + pad2(d.getMonth() + 1); };
const monthLabel = (m) => Number(m.split('-')[1]) + '월';
const dayLabel = (d) => { const x = new Date(d); return (x.getMonth() + 1) + '월 ' + x.getDate() + '일 (' + '일월화수목금토'[x.getDay()] + ')'; };
const timeLabel = (iso) => { const d = new Date(iso); const h = d.getHours(); return (h < 12 ? '오전 ' : '오후 ') + ((h % 12) || 12) + ':' + pad2(d.getMinutes()); };
const AI = !!(window.PM_CONFIG && window.PM_CONFIG.aiSimilar) && S.mode === 'live';
const inFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();

const ic = {
  home: '<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',
  sheet: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M17 4a4 4 0 0 1 0 8M22 21a6 6 0 0 0-4-5.6"/>',
  cam: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  print: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'
};
const svg = (k, c = 'currentColor', w = 1.9) => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" width="20" height="20">${ic[k]}</svg>`;

/* ---------- 상태 ---------- */
let sess = null;
// 자동 로그인: '로그인 유지'를 켜면 이 기기에 열쇠(토큰)만 남겨 다음부터 바로 들어갑니다. 비밀번호는 저장하지 않습니다.
// 끄면 브라우저를 닫을 때 로그아웃됩니다 (같이 쓰는 태블릿용).
let keepLogin = true;
try { keepLogin = localStorage.getItem('pm_keep') !== '0'; } catch (e) {}
try { sess = JSON.parse(sessionStorage.getItem('pm_sess') || localStorage.getItem('pm_sess') || 'null'); } catch (e) { sess = null; }
const saveSess = () => {
  try {
    localStorage.setItem('pm_keep', keepLogin ? '1' : '0');
    localStorage.removeItem('pm_sess'); sessionStorage.removeItem('pm_sess');
    if (sess) (keepLogin ? localStorage : sessionStorage).setItem('pm_sess', JSON.stringify(sess));
  } catch (e) {}
};
let B = null;               // 학생·학부모가 보는 자료
const T = { students: [], sid: null, b: null, up: null, month: thisMonth(), openWs: null };
let view = 'login';
let loginRole = 'student';
let solve = null;           // 풀고 있는 문제 묶음
let pMonth = null;

function toast(msg, ms = 2600) {
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), ms);
}
function modal(html, onMount) {
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div role="dialog" aria-modal="true">${html}</div>`;
  m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-close]')) m.remove(); });
  document.body.appendChild(m); onMount && onMount(m.firstElementChild, () => m.remove());
  const f = m.querySelector('input,textarea,select,button'); f && f.focus();
  return m;
}
function ask(text, yes, onYes, danger) {
  modal(`<p style="font-size:17px;font-weight:700">${esc(text)}</p><div class="row" style="margin-top:18px;justify-content:flex-end"><button class="btn" data-close>취소</button><button class="btn primary ${danger ? 'danger' : ''}" id="yes" style="${danger ? 'background:#B4364F;border-color:#B4364F' : ''}">${esc(yes)}</button></div>`,
    (box, close) => { box.querySelector('#yes').onclick = () => { close(); onYes(); }; });
}

/* ---------- 계산 ---------- */
function latestByProblem(attempts) {
  const m = new Map();
  attempts.slice().sort((a, b) => a.at.localeCompare(b.at)).forEach((a) => {
    const r = m.get(a.problemId) || { first: a, last: a, n: 0, wrongs: 0 };
    r.last = a; r.n++; if (!a.correct) r.wrongs++; m.set(a.problemId, r);
  });
  return m;
}
function wsProgress(b, ws) {
  const done = new Set(b.attempts.filter((a) => a.worksheetId === ws.id).map((a) => a.problemId));
  const right = new Set(b.attempts.filter((a) => a.worksheetId === ws.id && a.correct).map((a) => a.problemId));
  return { total: ws.problemIds.length, done: ws.problemIds.filter((id) => done.has(id)).length, right: ws.problemIds.filter((id) => right.has(id)).length };
}
function wrongList(b) {
  const lp = latestByProblem(b.attempts);
  const out = [];
  lp.forEach((r, pid) => {
    const p = b.problems.find((x) => x.id === pid); if (!p || p.source === 'history') return;
    if (!r.last.correct) out.push({ p, r, ws: r.last.worksheetId, fixed: false });
    else if (r.wrongs > 0) out.push({ p, r, ws: r.last.worksheetId, fixed: true });
  });
  return out.sort((a, b) => b.r.last.at.localeCompare(a.r.last.at));
}
function monthStats(b, m) {
  const pm = new Map(b.problems.map((p) => [p.id, p]));
  const at = b.attempts.filter((a) => monthOf(a.at) === m);
  const firsts = new Map(); at.forEach((a) => { if (!firsts.has(a.problemId) || a.at < firsts.get(a.problemId).at) firsts.set(a.problemId, a); });
  const list = [...firsts.values()];
  const n = list.length, c = list.filter((a) => a.correct).length;
  const units = {};
  list.forEach((a) => { const u = (pm.get(a.problemId) || {}).unit || '기타'; units[u] = units[u] || { name: u, n: 0, c: 0 }; units[u].n++; if (a.correct) units[u].c++; });
  const ul = Object.values(units).map((u) => ({ ...u, score: Math.round((u.c / u.n) * 100) }));
  const wr = wrongList({ ...b, attempts: b.attempts.filter((a) => monthOf(a.at) <= m) });
  const lessons = b.lessons.filter((l) => l.date.slice(0, 7) === m);
  return { n, c, acc: n ? Math.round((c / n) * 100) : null, units: ul, attended: lessons.filter((l) => l.attended).length, lessons: lessons.length,
    wrongTotal: wr.length, wrongFixed: wr.filter((w) => w.fixed).length, weak: ul.filter((u) => u.score < 80).sort((a, b) => a.score - b.score) };
}

/* ---------- 출력 (PDF로 저장) ---------- */
function doPrint(html) {
  document.getElementById('print').innerHTML = html;
  if (inFrame) { toast('미리보기 화면에서는 인쇄가 막혀 있어요. 실제 앱 주소에서 PDF로 저장할 수 있습니다.', 4200); return; }
  setTimeout(() => window.print(), 150);
}
function problemHtml(p, i, withAns) {
  const ch = p.choices && p.choices.length ? `<ol>${p.choices.map((c) => `<li>${esc(c)}</li>`).join('')}</ol>` : '';
  const ans = withAns ? `<div><b>정답: ${esc(p.choices && p.choices.length ? (CIRC[Number(p.answer) - 1] || p.answer) : p.answer)}</b> ${esc(p.explanation || '')}</div>` : '';
  return `<div class="pp"><span class="n">${i + 1}.</span>${esc(p.text)} <span class="src">${esc([p.page ? p.page + '쪽' : '', p.label].filter(Boolean).join(' '))}</span>${withAns ? '' : ch}${ans}</div>`;
}
function printSheet(title, studentName, problems) {
  const head = (t) => `<div class="ph"><img src="${LOGO}" alt=""><div class="t">${esc(t)}</div></div>`;
  doPrint(`${head(title)}<div class="pinfo"><span>이름 ${esc(studentName || '')}</span><span>날짜</span><span>점수</span></div>
    <div class="pgrid">${problems.map((p, i) => problemHtml(p, i, false)).join('')}</div>
    <div class="pans">${head('정답과 풀이')}<div class="pgrid">${problems.map((p, i) => problemHtml(p, i, true)).join('')}</div></div>
    <div class="pfoot">프라이빗 수학과외 · PRIVATE MATH</div>`);
}

/* ---------- 공통 조각 ---------- */
const logoImg = (h = 34) => `<img class="logo" src="${LOGO}" alt="프라이빗 수학과외" style="height:${h}px">`;
function tabbar(items) {
  return `<nav class="tabbar" aria-label="하단 메뉴">${items.map(([v, label, k]) => `<button data-go="${v}" ${view === v ? 'aria-current="page"' : ''}>${svg(k)}${label}</button>`).join('')}</nav>`;
}
const studentTabs = () => tabbar([['home', '홈', 'home'], ['sheets', '학습지', 'sheet'], ['wrongs', '오답노트', 'book'], ['record', '내 기록', 'chart']]);
function topbar(right = '') {
  return `<header class="top">${logoImg(32)}<div class="row">${right}<button class="btn sm ghost" data-act="logout" aria-label="로그아웃">${svg('out')}</button></div></header>`;
}
const demoNote = () => S.mode === 'demo' ? `<p class="small muted" style="text-align:center;margin-top:16px">체험판입니다. 자료는 이 기기에만 저장됩니다.</p>` : '';

/* ---------- 로그인 ---------- */
function vLogin() {
  const lab = loginRole === 'parent' ? '자녀 이름' : loginRole === 'teacher' ? '선생님 이메일' : '이름';
  const ph = loginRole === 'teacher' ? (S.mode === 'demo' ? '체험판은 아무 글자나' : '이메일 주소') : '예: 이하준';
  const pwph = loginRole === 'teacher' ? (S.mode === 'demo' ? '체험판 비밀번호 0000' : '비밀번호') : loginRole === 'parent' ? '학부모 비밀번호' : '선생님이 알려준 4자리';
  return `<main style="max-width:440px;margin:0 auto;padding:calc(48px + env(safe-area-inset-top)) 24px 40px;min-height:100vh;display:flex;flex-direction:column">
    <div style="display:flex;justify-content:center;margin-top:18px">${logoImg(104)}</div>
    <p class="serif" style="margin-top:22px;text-align:center;font-size:20px;font-weight:600">오늘도 한 문제씩, 정확하게</p>
    <p class="small muted" style="text-align:center;margin-top:4px">인천 검단 · 중등 1:1 · 1:2 수학과외</p>
    <div class="seg" role="group" aria-label="접속 구분" style="margin-top:32px">
      ${[['student', '학생'], ['parent', '학부모'], ['teacher', '선생님']].map(([r, l]) => `<button data-role="${r}" aria-pressed="${loginRole === r}">${l}</button>`).join('')}
    </div>
    <form id="lf" class="col" style="margin-top:20px;gap:14px">
      <label class="f">${lab}<input class="inp" id="ln" autocomplete="username" placeholder="${esc(ph)}" required></label>
      <label class="f">비밀번호<input class="inp" id="lp" type="password" ${loginRole !== 'teacher' ? 'inputmode="numeric"' : ''} autocomplete="current-password" placeholder="${esc(pwph)}" required></label>
      <label class="small" style="display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer"><input type="checkbox" id="lkeep" ${keepLogin ? 'checked' : ''} style="width:22px;height:22px;accent-color:var(--navy)"> 이 기기에서 로그인 유지</label>
      <p id="lerr" class="small" style="color:var(--bad);min-height:20px;margin-top:-6px" role="alert"></p>
      <button class="btn primary block" style="min-height:56px;font-size:17px">들어가기</button>
    </form>
    <p class="small muted" style="text-align:center;margin-top:16px">비밀번호를 잊었다면 선생님께 문자 주세요</p>
    ${S.mode === 'demo' ? `<div class="card tight" style="margin-top:18px;font-size:13px;line-height:1.7"><b>체험해 보기</b><br>학생: 이하준 / 1234 · 학부모: 이하준 / 5678 · 선생님: 비밀번호 0000</div>` : ''}
    <div style="flex:1"></div>
    <p class="small" style="text-align:center;letter-spacing:3px;color:var(--mute);margin-top:24px">PRIVATE MATH</p>
  </main>`;
}
async function doLogin(e) {
  e.preventDefault();
  const name = document.getElementById('ln').value.trim(), pw = document.getElementById('lp').value.trim();
  const err = document.getElementById('lerr'); err.textContent = '';
  keepLogin = document.getElementById('lkeep').checked;
  try {
    if (loginRole === 'teacher') { sess = await S.teacherLogin(name, pw); saveSess(); go('t-students'); }
    else { sess = await S.studentLogin(loginRole, name, pw); saveSess(); go(loginRole === 'parent' ? 'report' : 'home'); }
  } catch (x) { err.textContent = x.message || '들어가지 못했습니다'; }
}

/* ---------- 학생 ---------- */
function currentSheet(b) {
  const ws = b.worksheets.slice().sort((a, c) => c.createdAt.localeCompare(a.createdAt));
  return ws.find((w) => { const p = wsProgress(b, w); return p.done < p.total; }) || ws[0];
}
function vHome() {
  const b = B, s = b.student, ws = currentSheet(b);
  const now = new Date();
  const left = ws ? (() => { const p = wsProgress(b, ws); return p.total - p.done; })() : 0;
  const wk = b.attempts.filter((a) => now - new Date(a.at) < 7 * 864e5);
  const pwk = b.attempts.filter((a) => { const d = now - new Date(a.at); return d >= 7 * 864e5 && d < 14 * 864e5; });
  const acc = (l) => l.length ? Math.round(l.filter((a) => a.correct).length / l.length * 100) : null;
  const a1 = acc(wk), a0 = acc(pwk);
  const wr = wrongList(b).slice(0, 3);
  const nextLesson = b.lessons.filter((l) => l.date >= PMStore.ymd(now)).sort((x, y) => x.date.localeCompare(y.date))[0];
  return `${topbar()}<main class="wrap" style="max-width:640px;padding-top:4px">
    <p class="muted small">${dayLabel(now)}</p>
    <h1 class="serif" style="font-size:26px;margin-top:2px">${esc(s.name)} 학생</h1>
    <p class="muted" style="margin-top:4px">${ws ? (left ? `풀지 않은 문제가 ${left}개 있습니다` : '받은 학습지를 모두 풀었습니다') : '오늘도 차근차근 해 봅시다'}</p>
    ${ws ? (() => { const p = wsProgress(b, ws); return `<section class="card navy hero col" style="margin-top:16px;gap:14px;border-radius:22px">
      <div class="row"><span class="chip" style="background:var(--pink);color:var(--ink)">선생님이 보낸 학습지</span><span class="small" style="color:#C9CFDC">${dayLabel(ws.createdAt)}</span></div>
      <div><p style="font-size:19px;font-weight:700">${esc(ws.title)}</p><p class="small" style="color:#C9CFDC;margin-top:2px">${esc(ws.note || '')}</p></div>
      <div class="row"><div class="bar grow" style="background:rgba(255,255,255,.18)"><i class="p" style="width:${p.total ? p.done / p.total * 100 : 0}%"></i></div><span class="small">${p.done} / ${p.total}</span></div>
      <div class="row" style="position:relative;z-index:1"><button class="btn grow" data-solve="${ws.id}" style="font-weight:700">${p.done ? (p.done < p.total ? '이어서 풀기' : '다시 보기') : '풀기 시작'}</button><button class="btn" data-print="${ws.id}" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.35)">${svg('print', '#fff')}PDF</button></div>
    </section>`; })() : `<section class="card" style="margin-top:16px"><p>아직 받은 학습지가 없습니다.</p></section>`}
    <div class="grid2" style="margin-top:12px">
      <div class="card tight"><p class="small muted">다음 수업</p><p style="font-size:17px;font-weight:700;margin-top:4px">${nextLesson ? dayLabel(nextLesson.date) : esc(s.nextClass || '선생님께 확인')}</p>${nextLesson ? '' : ''}</div>
      <div class="card tight"><p class="small muted">이번 주 푼 문제</p><p style="font-size:17px;font-weight:700;margin-top:4px">${wk.length}문항</p></div>
    </div>
    <section class="card" style="margin-top:12px;padding:8px 18px">
      <div class="row" style="justify-content:space-between;padding:8px 0 4px"><h2 style="font-size:15px">다시 볼 오답</h2><button class="btn sm ghost" data-go="wrongs">전체 보기</button></div>
      <div class="list">${wr.length ? wr.map((w) => `<div class="li"><span class="badge">${esc((w.p.unit || '').slice(0, 2))}</span><div class="grow"><p style="font-size:14px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(w.p.text)}</p><p class="small muted">${esc([w.p.page && w.p.page + '쪽', w.p.label].filter(Boolean).join(' '))}</p></div><span class="small" style="font-weight:700;color:${w.fixed ? 'var(--ok)' : 'var(--pinkink)'}">${w.fixed ? '해결' : '복습'}</span></div>`).join('') : '<p class="li small muted">다시 볼 문제가 없습니다.</p>'}</div>
    </section>
    ${demoNote()}
  </main>${studentTabs()}`;
}
function vSheets() {
  const ws = B.worksheets.slice().sort((a, c) => c.createdAt.localeCompare(a.createdAt));
  return `${topbar()}<main class="wrap" style="max-width:640px;padding-top:4px"><h1 class="serif" style="font-size:24px">학습지</h1>
    <div class="col" style="margin-top:14px">${ws.map((w) => { const p = wsProgress(B, w); return `<div class="card tight"><div class="row"><div class="grow"><p style="font-weight:700">${esc(w.title)}</p><p class="small muted">${dayLabel(w.createdAt)} · ${p.total}문제${p.done ? ` · 맞힌 문제 ${p.right}개` : ''}</p></div><span class="chip ${p.done === p.total ? 'ok' : p.done ? '' : 'gray'}">${p.done === p.total ? '완료' : p.done ? p.done + '/' + p.total : '새 학습지'}</span></div>
      <div class="row" style="margin-top:10px"><button class="btn sm primary grow" data-solve="${w.id}">${p.done === p.total ? '다시 보기' : '풀기'}</button><button class="btn sm" data-print="${w.id}">${svg('print')}PDF 인쇄</button></div></div>`; }).join('') || '<p class="muted">아직 받은 학습지가 없습니다.</p>'}</div></main>${studentTabs()}`;
}
function vWrongs() {
  const w = wrongList(B);
  const open = w.filter((x) => !x.fixed);
  return `${topbar()}<main class="wrap" style="max-width:640px;padding-top:4px"><div class="row" style="justify-content:space-between"><h1 class="serif" style="font-size:24px">오답노트</h1>${open.length ? `<button class="btn sm primary" data-act="retry">틀린 ${open.length}문제 다시 풀기</button>` : ''}</div>
    <div class="col" style="margin-top:14px">${w.map((x) => `<div class="card tight"><div class="row" style="align-items:flex-start"><span class="badge ${x.fixed ? 'n' : ''}">${x.fixed ? '해결' : '복습'}</span><div class="grow"><p style="font-size:15px;line-height:1.6">${esc(x.p.text)}</p><p class="small muted" style="margin-top:4px">${esc([x.p.unit, x.p.page && x.p.page + '쪽', x.p.label].filter(Boolean).join(' · '))}</p>${x.p.answer ? `<p class="small" style="margin-top:6px"><b>정답 ${esc(x.p.choices && x.p.choices.length ? CIRC[Number(x.p.answer) - 1] || x.p.answer : x.p.answer)}</b> ${esc(x.p.explanation || '')}</p>` : ''}</div></div></div>`).join('') || '<p class="muted">다시 볼 문제가 없습니다.</p>'}</div></main>${studentTabs()}`;
}
function vRecord() {
  const m = thisMonth(), st = monthStats(B, m), pst = monthStats(B, prevMonth(m));
  return `${topbar()}<main class="wrap" style="max-width:640px;padding-top:4px"><h1 class="serif" style="font-size:24px">내 기록 · ${monthLabel(m)}</h1>
    <div class="grid3" style="margin-top:14px">${stat('푼 문제', st.n, '문제')}${stat('정답률', st.acc ?? '–', st.acc === null ? '' : '%', pst.acc !== null && st.acc !== null ? (st.acc - pst.acc) : null)}${stat('수업', st.attended, '회')}</div>
    <section class="card col" style="margin-top:12px"><h2 style="font-size:16px">단원별 정답률</h2>${bars(st.units)}</section></main>${studentTabs()}`;
}
const stat = (label, val, unit, diff) => `<div class="card tight"><p class="small muted">${label}</p><p style="font-size:20px;font-weight:700;margin-top:4px">${esc(val)}<span style="font-size:13px;font-weight:500">${unit}</span></p>${diff !== null && diff !== undefined && diff !== 0 ? `<p class="small" style="color:${diff > 0 ? 'var(--ok)' : 'var(--bad)'}">지난달보다 ${Math.abs(diff)}%p ${diff > 0 ? '↑' : '↓'}</p>` : ''}</div>`;
const bars = (units) => units.length ? units.map((u) => `<div class="col" style="gap:6px"><div class="row" style="justify-content:space-between;font-size:13px"><span>${esc(u.name)}</span><b style="color:${u.score >= 80 ? 'var(--ink)' : 'var(--pinkink)'}">${u.score}점</b></div><div class="bar"><i class="${u.score >= 80 ? '' : 'p'}" style="width:${u.score}%"></i></div></div>`).join('') : '<p class="small muted">이번 달 기록이 아직 없습니다.</p>';

/* ---------- 문제 풀기 + 연습장 ---------- */
function startSolve(items, title, from) {
  const b = sess.role === 'teacher' ? T.b : B;
  solve = { items, title, from, i: 0, pick: {}, strokes: {}, result: {}, b };
  items.forEach((it) => { const last = b.attempts.filter((a) => a.problemId === it.p.id && a.worksheetId === it.ws).sort((a, c) => c.at.localeCompare(a.at))[0]; if (last && from !== 'retry') solve.result[it.p.id] = last; });
  const firstOpen = items.findIndex((it) => !solve.result[it.p.id]);
  solve.i = firstOpen >= 0 ? firstOpen : 0;
  go('solve');
}
function vSolve() {
  const sv = solve, it = sv.items[sv.i], p = it.p, res = sv.result[p.id];
  const picked = sv.pick[p.id] ?? (res ? res.answer : '');
  const mc = p.choices && p.choices.length;
  const dots = sv.items.map((x, k) => `<span class="${sv.result[x.p.id] ? 'd' : k === sv.i ? 'c' : ''}"></span>`).join('');
  const choiceHtml = mc ? `<div class="choices" style="margin-top:14px">${p.choices.map((c, k) => {
      const v = String(k + 1); let cls = '';
      if (res) { if (p.answer && v === String(p.answer)) cls = 'right'; else if (v === String(res.answer) && !res.correct) cls = 'wrong'; }
      return `<button data-pick="${v}" aria-pressed="${!res && picked === v}" class="${cls}" ${res ? 'disabled' : ''}>${esc(c)}</button>`; }).join('')}</div>`
    : `<label class="f" style="margin-top:14px">답<input class="inp" id="sa" value="${esc(picked)}" ${res ? 'disabled' : ''} placeholder="답을 적으세요" inputmode="text"></label>`;
  const fb = res ? `<div class="feedback ${res.correct ? 'ok' : 'no'}" style="margin-top:12px"><b>${res.correct ? '정답입니다.' : '다시 확인해 봅시다.'}</b> ${p.answer ? `정답은 ${esc(mc ? CIRC[Number(p.answer) - 1] || p.answer : p.answer)}입니다.` : ''} ${esc(p.explanation || '')}</div>` : '';
  const last = sv.i === sv.items.length - 1;
  const tools = [['pen', '검정 펜', '#1F2D4F', 14], ['red', '빨강 펜', '#C2577A', 14], ['blue', '파랑 펜', '#2F6FB5', 14], ['hl', '형광펜', '#F2D16B', 20], ['er', '지우개', '#fff', 18]];
  return `<div class="solve ${sv.big ? 'big' : ''}">
    <header class="solvehead"><button class="btn sm ghost" data-act="exitsolve" aria-label="나가기">${svg('back')}</button>
      <div class="grow"><p style="font-weight:700;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(sv.title)}</p><p class="small muted">${sv.i + 1} / ${sv.items.length}</p></div>
      <div class="dots" aria-hidden="true">${dots}</div></header>
    <section class="card pq">
      <div class="row" style="flex-wrap:wrap;gap:8px"><span class="serif" style="font-size:26px;font-weight:700">${pad2(sv.i + 1)}</span>${p.label ? `<span class="chip">${esc([p.page && p.page + '쪽', p.label].filter(Boolean).join(' '))}</span>` : ''}${p.unit ? `<span class="chip gray">${esc(p.unit)}</span>` : ''}</div>
      <p class="qtext" style="margin-top:10px">${esc(p.text)}</p>${choiceHtml}${fb}
    </section>
    <section class="card padbox">
      <div class="padtools"><span class="lbl" style="font-size:14px;font-weight:700;padding:0 6px">연습장</span>
        ${tools.map(([id, name, c, sz]) => `<button class="t" data-tool="${id}" aria-label="${name}" aria-pressed="${(sv.tool || 'pen') === id}"><span style="width:${sz}px;height:${sz}px;background:${c};${id === 'er' ? 'border:2px solid #7A8296' : ''}"></span></button>`).join('')}
        <span class="grow" style="min-width:4px"></span><button class="t" data-act="undo" aria-label="되돌리기">${svg('undo')}</button><button class="btn sm" data-act="padbig" aria-pressed="${!!sv.big}">${sv.big ? '작게' : '크게'}</button><button class="btn sm" data-act="clear">지우기</button></div>
      <div class="pad"><canvas id="pad" aria-label="필기 연습장. 펜이나 손가락으로 쓰세요"></canvas></div>
    </section>
    <footer class="solvefoot">
      <button class="btn" data-act="prev" ${sv.i === 0 ? 'disabled' : ''}>이전</button>
      ${res ? `<button class="btn primary grow" data-act="${last ? 'finish' : 'next'}">${last ? '결과 보기' : '다음 문제'}</button>`
        : `<button class="btn primary grow" data-act="submit">답 제출</button>`}
    </footer></div>`;
}
function mountPad() {
  const el = document.getElementById('pad'); if (!el) return;
  const sv = solve, pid = sv.items[sv.i].p.id;
  sv.strokes[pid] = sv.strokes[pid] || [];
  const strokes = sv.strokes[pid];
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const fit = () => { el.width = el.clientWidth * dpr; el.height = el.clientHeight * dpr; draw(); };
  const TOOLS = { pen: ['#1F2D4F', 2.4, 1], red: ['#C2577A', 2.4, 1], blue: ['#2F6FB5', 2.4, 1], hl: ['#F2D16B', 16, .4], er: ['#000', 26, 1] };
  function draw() {
    const g = el.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, el.width, el.height);
    strokes.forEach((s) => {
      g.globalCompositeOperation = s.t === 'er' ? 'destination-out' : 'source-over'; g.globalAlpha = TOOLS[s.t][2];
      g.strokeStyle = TOOLS[s.t][0]; g.lineCap = 'round'; g.lineJoin = 'round';
      for (let k = 1; k < s.p.length; k++) { const a = s.p[k - 1], b = s.p[k]; g.lineWidth = TOOLS[s.t][1] * (s.t === 'pen' || s.t === 'red' || s.t === 'blue' ? (0.6 + (b[2] || .5)) : 1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
      if (s.p.length === 1) { g.lineWidth = TOOLS[s.t][1]; g.beginPath(); g.moveTo(s.p[0][0], s.p[0][1]); g.lineTo(s.p[0][0] + .1, s.p[0][1]); g.stroke(); }
    });
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  let live = null;
  const pos = (e) => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, e.pointerType === 'pen' ? e.pressure : .5]; };
  el.onpointerdown = (e) => {
    if (e.pointerType === 'pen') sv.penSeen = true;
    if (sv.penSeen && e.pointerType === 'touch') return; // 펜을 쓰면 손바닥 터치는 무시
    el.setPointerCapture(e.pointerId); live = { t: sv.tool || 'pen', p: [pos(e)] }; strokes.push(live); draw();
  };
  el.onpointermove = (e) => { if (!live) return; (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach((x) => live.p.push(pos(x))); draw(); };
  el.onpointerup = el.onpointercancel = () => { live = null; };
  sv.redraw = draw; sv.canvas = el;
  fit(); new ResizeObserver(fit).observe(el);
}
function padImage() {
  const sv = solve, el = sv.canvas, pid = sv.items[sv.i].p.id;
  if (!el || !(sv.strokes[pid] || []).length) return '';
  const w = Math.min(900, el.width), h = Math.round(el.height * (w / el.width));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(el, 0, 0, w, h);
  return c.toDataURL('image/jpeg', 0.7);
}
async function submitAnswer() {
  const sv = solve, it = sv.items[sv.i], p = it.p;
  const mc = p.choices && p.choices.length;
  const ans = mc ? sv.pick[p.id] : (document.getElementById('sa') || {}).value;
  if (!ans) { toast(mc ? '답을 골라 주세요' : '답을 적어 주세요'); return; }
  if (sess.role === 'teacher') { toast('선생님 미리보기에서는 제출되지 않습니다'); return; }
  const btn = document.querySelector('[data-act=submit]'); if (btn) btn.disabled = true;
  try {
    const att = await S.submit(sess, { worksheetId: it.ws, problemId: p.id, answer: ans, scratch: padImage() });
    if (att.rightAnswer !== undefined) { p.answer = att.rightAnswer; p.explanation = att.explanation; }
    B.attempts.push(att); sv.result[p.id] = att; render();
  } catch (x) { toast(x.message || '제출하지 못했습니다'); if (btn) btn.disabled = false; }
}
function vDone() {
  const sv = solve, n = sv.items.length, r = sv.items.filter((x) => sv.result[x.p.id] && sv.result[x.p.id].correct).length;
  return `<main class="wrap" style="max-width:520px;text-align:center;padding-top:calc(60px + env(safe-area-inset-top))">
    ${logoImg(60)}<h1 class="serif" style="font-size:28px;margin-top:24px">${r === n ? '학습지를 마쳤습니다' : '학습지를 마쳤습니다'}</h1>
    <p class="muted" style="margin-top:8px">${r === n ? '수고했습니다. 선생님이 풀이를 확인합니다.' : '다시 볼 문제는 오답노트에 정리했습니다. 선생님이 풀이를 확인합니다.'}</p>
    <div class="col" style="margin-top:28px"><button class="btn primary block" data-go="home">홈으로</button>${r < n ? '<button class="btn block" data-go="wrongs">오답노트 보기</button>' : ''}</div></main>`;
}

/* ---------- 학부모 / 월간 보고서 ---------- */
/* 선생님 전용 학습 분석 (자동 계산). 학부모 화면·학부모 PDF에는 나오지 않음. */
function analysisText(b, m) {
  const st = monthStats(b, m), pst = monthStats(b, prevMonth(m));
  if (!st.n) return '이번 달 학습 기록이 아직 없습니다.';
  return `${monthLabel(m)}에는 ${st.n}문제를 풀었고 첫 시도 정답률은 ${st.acc}%${pst.acc !== null ? `로 지난달보다 ${Math.abs(st.acc - pst.acc)}%p ${st.acc >= pst.acc ? '올랐습니다' : '내려갔습니다'}` : '입니다'}. ${st.weak.length ? `보완이 필요한 단원은 ${st.weak.slice(0, 2).map((u) => `${u.name}(${u.score}점)`).join(', ')}입니다.` : '모든 단원이 80점 이상입니다.'}`;
}
function analysisHtml(b, m, forPrint) {
  const st = monthStats(b, m), pst = monthStats(b, prevMonth(m));
  if (forPrint) {
    return `<div class="ph"><img src="${LOGO}" alt=""><div class="t">${monthLabel(m)} 학습 분석 (선생님용)</div></div>
      <p>${esc(b.student.name)} 학생 · ${esc(b.student.grade || '')} · 학부모에게 보내지 않는 내부 자료</p>
      <div class="prep"><h2>요약</h2><p>출석 ${st.attended}회 · 푼 문제 ${st.n}문항 · 첫 시도 정답률 ${st.acc ?? '–'}% · 오답 해결 ${st.wrongFixed}/${st.wrongTotal}</p>
      <h2>단원별 성취도</h2><div class="bars">${st.units.map((u) => `<div><span style="width:110pt">${esc(u.name)}</span><b style="width:${u.score * 1.6}pt"></b><span>${u.score}점 (${u.c}/${u.n})</span></div>`).join('')}</div>
      <h2>자동 분석</h2><p>${esc(analysisText(b, m))}</p></div><div class="pfoot">프라이빗 수학과외 · 선생님용</div>`;
  }
  return `<section class="card col" style="gap:14px;background:#FCFBF9">
    <div class="row"><div class="grow"><h2 style="font-size:16px">학습 분석</h2><p class="small muted">선생님만 보는 자동 계산입니다. 학부모에게는 보이지도 보내지지도 않습니다.</p></div><button class="btn sm" data-act="tprintanalysis">${svg('print')}분석 PDF</button></div>
    <div class="grid3">${stat('출석', st.attended, '회')}${stat('푼 문제', st.n, '문항')}${stat('정답률', st.acc ?? '–', st.acc === null ? '' : '%', pst.acc !== null && st.acc !== null ? st.acc - pst.acc : null)}</div>
    <div class="col" style="gap:10px"><p class="small" style="font-weight:700">단원별 성취도</p>${bars(st.units)}</div>
    <p style="font-size:14px">틀린 문제 ${st.wrongTotal}개 중 <b>${st.wrongFixed}개</b>를 다시 풀어 해결했습니다.${st.weak.length ? ` 자주 틀린 단원: ${st.weak.slice(0, 3).map((u) => `${esc(u.name)} ${u.n - u.c}문제`).join(' · ')}` : ''}</p>
    <div class="card tight" style="background:#fff"><p class="small muted">자동 분석</p><p style="margin-top:4px;line-height:1.7">${esc(analysisText(b, m))}</p></div>
  </section>`;
}
function readReportForm() {
  const v = (id) => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
  return { progress: v('rpg'), strengths: v('rst'), improve: v('rim'), plan: v('rp'), comment: v('rc') };
}
/* 학부모 보고서: 선생님이 쓴 소견 중심. 점수·틀린 개수는 학부모에게 보이지 않음. */
function reportDraft(b, m) {
  const st = monthStats(b, m);
  const names = st.units.map((u) => u.name).filter((x) => x !== '기타');
  const good = st.units.filter((u) => u.score >= 80 && u.name !== '기타').map((u) => u.name);
  const weak = st.weak.filter((u) => u.name !== '기타').map((u) => u.name);
  return {
    progress: names.length ? `이번 달은 ${names.slice(0, 3).join(', ')} 단원을 중심으로 학습했습니다.` : '이번 달은 지난 진도를 복습하며 기본 개념을 다졌습니다.',
    strengths: good.length ? `${good.slice(0, 2).join(', ')} 단원은 개념을 안정적으로 이해하고 있으며, 풀이 과정도 차분하게 적고 있습니다.` : '수업에 성실하게 참여하며 꾸준히 문제를 풀어 나가고 있습니다.',
    improve: weak.length ? `${weak.slice(0, 2).join(', ')} 단원은 조금 더 연습이 필요하여, 비슷한 유형의 문제로 함께 보완하고 있습니다.` : '배운 내용을 시험 형식의 문제에 적용하는 연습을 이어 가겠습니다.',
    plan: ''
  };
}
function reportHtml(b, m, rep, forPrint) {
  const st = monthStats(b, m);
  const r = rep || {};
  const filled = !!(r.progress || r.strengths || r.improve || r.comment || r.plan);
  const blocks = [['이번 달 학습 내용', r.progress], ['잘하고 있는 점', r.strengths], ['함께 보완할 점', r.improve], ['다음 달 계획', r.plan], ['선생님 말씀', r.comment]].filter(([, v]) => v && String(v).trim());
  const meta = `${esc(b.student.name)} 학생 · ${esc(b.student.grade || '')} · 출석 ${st.attended}회`;
  if (forPrint) {
    return `<div class="ph"><img src="${LOGO}" alt=""><div class="t">${monthLabel(m)} 학습 보고서</div></div>
      <p>${meta}</p>
      <div class="prep">${filled ? blocks.map(([h, v]) => `<h2>${h}</h2><p style="white-space:pre-wrap">${esc(v)}</p>`).join('') : '<p>선생님이 보고서를 작성하고 있습니다.</p>'}
      <p style="margin-top:18pt;text-align:right">프라이빗수학 담당 선생님 드림</p></div><div class="pfoot">프라이빗 수학과외 · PRIVATE MATH</div>`;
  }
  return `<div class="col" style="gap:14px">
    <div><p class="small" style="letter-spacing:2px;color:var(--pinkink);font-weight:700">MONTHLY REPORT</p>
      <h1 class="serif" style="font-size:28px;margin-top:4px">${monthLabel(m)} 학습 보고서</h1>
      <p class="muted" style="margin-top:4px">${meta}</p></div>
    ${filled ? blocks.map(([h, v], i) => `<section class="card ${i === 0 ? 'navy' : ''} col" style="gap:8px"><h2 style="font-size:16px">${h}</h2><p style="font-size:15px;line-height:1.8;white-space:pre-wrap;${i === 0 ? 'color:#E4E7EE' : ''}">${esc(v)}</p></section>`).join('')
      + '<p class="serif" style="text-align:right;color:var(--pinkink)">프라이빗수학 담당 선생님 드림</p>'
      : '<section class="card"><p class="muted">선생님이 이번 달 보고서를 작성하고 있습니다.</p></section>'}
  </div>`;
}
function vReport() {
  const months = [...new Set([thisMonth(), ...B.attempts.map((a) => monthOf(a.at)), ...B.reports.map((r) => r.month)])].sort().reverse().slice(0, 6);
  if (!pMonth || !months.includes(pMonth)) pMonth = months.find((m) => B.reports.some((r) => r.month === m && r.publishedAt)) || months[0];
  const rep = B.reports.find((r) => r.month === pMonth && r.publishedAt);
  return `${topbar(`<button class="btn sm" data-act="printreport">${svg('print')}PDF로 저장</button>`)}<main class="wrap" style="max-width:640px;padding-top:4px">
    <div class="seg" role="group" aria-label="월 선택" style="margin-bottom:16px">${months.slice().reverse().map((m) => `<button data-month="${m}" aria-pressed="${m === pMonth}">${monthLabel(m)}</button>`).join('')}</div>
    ${reportHtml(B, pMonth, rep)}
    <p class="small muted" style="margin-top:14px;text-align:center">매달 1일 오전에 지난달 보고서가 새로 올라옵니다</p>${demoNote()}</main>`;
}

/* ---------- 선생님 ---------- */
const TV = [['t-students', '학생 관리', 'users'], ['t-upload', '오답 올리기', 'cam'], ['t-sheets', '학습지·결과', 'sheet'], ['t-report', '월간 보고서', 'chart'], ['t-lessons', '수업 기록', 'cal'], ['t-settings', '설정', 'gear']];
function tShell(body) {
  return `<div class="tlay"><nav class="side" aria-label="선생님 메뉴"><div class="lg">${logoImg(56)}</div>
    ${TV.map(([v, l, k]) => `<button data-go="${v}" ${view === v ? 'aria-current="page"' : ''}>${svg(k, view === v ? '#1F2D4F' : '#C9CFDC')}${l}</button>`).join('')}
    <span style="flex:1"></span><button data-act="logout">${svg('out', '#C9CFDC')}로그아웃</button></nav>
    <div style="flex:1;min-width:0"><nav class="tnav" aria-label="선생님 메뉴">${TV.map(([v, l]) => `<button data-go="${v}" ${view === v ? 'aria-current="page"' : ''}>${l}</button>`).join('')}<button data-act="logout">로그아웃</button></nav>
    <main class="tmain">${body}</main></div></div>`;
}
const head = (t, sub, right = '') => `<div class="row" style="justify-content:space-between;align-items:flex-end;flex-wrap:wrap;margin:10px 0 18px"><div><h1 class="serif" style="font-size:26px">${t}</h1>${sub ? `<p class="small muted" style="margin-top:4px">${sub}</p>` : ''}</div>${right}</div>`;
function studentPicker() {
  return `<label class="f" style="max-width:320px;margin-bottom:14px">학생<select class="inp" id="tsel">${T.students.map((s) => `<option value="${s.id}" ${s.id === T.sid ? 'selected' : ''}>${esc(s.name)} (${esc(s.grade || '')})</option>`).join('')}</select></label>`;
}
function vTStudents() {
  return tShell(`${head('학생 관리', '학생과 학부모는 이름과 비밀번호로 들어옵니다', '<button class="btn primary" data-act="addstudent">학생 추가</button>')}
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px">${T.students.map((s) => `<div class="card col" style="gap:8px">
      <div class="row"><span class="badge n" style="border-radius:20px">${esc(s.name.slice(-2, -1) || s.name[0])}</span><div class="grow"><p style="font-weight:700">${esc(s.name)}</p><p class="small muted">${esc([s.grade, s.mode, s.book].filter(Boolean).join(' · '))}</p></div></div>
      <p class="small">학생 비밀번호 <b>${esc(s.pin)}</b> · 학부모 <b>${esc(s.parentPin)}</b></p>
      <div class="row"><button class="btn sm grow" data-edit="${s.id}">고치기</button><button class="btn sm grow" data-goupload="${s.id}">${svg('cam')}오답 올리기</button></div></div>`).join('') || '<p class="muted">아직 학생이 없습니다. 학생 추가를 눌러 주세요.</p>'}</div>`);
}
function studentForm(s) {
  s = s || { name: '', grade: '중1', mode: '1:1', book: '', pin: String(Math.floor(1000 + Math.random() * 9000)), parentPin: String(Math.floor(1000 + Math.random() * 9000)), nextClass: '', memo: '' };
  modal(`<h2 style="font-size:20px">${s.id ? '학생 정보 고치기' : '학생 추가'}</h2><form id="sf" class="col" style="margin-top:16px">
    <label class="f">이름<input class="inp" name="name" value="${esc(s.name)}" required></label>
    <div class="grid2"><label class="f">학년<select class="inp" name="grade">${['중1', '중2', '중3', '고1', '초6'].map((g) => `<option ${g === s.grade ? 'selected' : ''}>${g}</option>`).join('')}</select></label>
    <label class="f">수업<select class="inp" name="mode">${['1:1', '1:2'].map((g) => `<option ${g === s.mode ? 'selected' : ''}>${g}</option>`).join('')}</select></label></div>
    <label class="f">교재<input class="inp" name="book" value="${esc(s.book)}" placeholder="예: 개념원리 중1-2"></label>
    <div class="grid2"><label class="f">학생 비밀번호<input class="inp" name="pin" value="${esc(s.pin)}" inputmode="numeric" required></label><label class="f">학부모 비밀번호<input class="inp" name="parentPin" value="${esc(s.parentPin)}" inputmode="numeric" required></label></div>
    <label class="f">정기 수업 시간<input class="inp" name="nextClass" value="${esc(s.nextClass)}" placeholder="예: 화·토 오후 2시"></label>
    <label class="f">메모 (선생님만 봄)<textarea class="inp" name="memo">${esc(s.memo)}</textarea></label>
    <div class="row" style="justify-content:space-between;margin-top:6px">${s.id ? '<button type="button" class="btn danger" id="del">학생 삭제</button>' : '<span></span>'}<div class="row"><button type="button" class="btn" data-close>취소</button><button class="btn primary">저장</button></div></div></form>`,
  (box, close) => {
    box.querySelector('#sf').onsubmit = async (e) => {
      e.preventDefault(); const f = new FormData(e.target); const o = { ...s }; for (const [k, v] of f) o[k] = String(v).trim();
      if (!o.name || !o.pin || !o.parentPin) { toast('이름과 비밀번호를 넣어 주세요'); return; }
      if (T.students.some((x) => x.id !== s.id && x.name.replace(/\s/g, '') === o.name.replace(/\s/g, ''))) { toast('같은 이름의 학생이 있어요. 이름 뒤에 학년을 붙여 주세요.'); return; }
      try { await S.saveStudent(o); close(); await loadT(); toast('저장했습니다'); render(); } catch (x) { toast(x.message); }
    };
    const d = box.querySelector('#del');
    if (d) d.onclick = () => { close(); ask(`${s.name} 학생의 모든 기록을 지울까요? 되돌릴 수 없습니다.`, '삭제', async () => { await S.deleteStudent(s.id); if (T.sid === s.id) T.sid = null; await loadT(); render(); }, true); };
  });
}
function vTUpload() {
  const u = T.up || (T.up = { studentId: T.sid, imageData: '', book: '', page: '', labels: '', unit: '', originalText: '', count: 2, difficulty: 'same', gen: [], busy: false });
  const st = T.students.find((s) => s.id === (u.studentId || T.sid));
  if (st && !u.book) u.book = st.book || '';
  return tShell(`${head('틀린 문제 올리기', '틀린 문제 사진을 남기고, 유사문제를 붙여 넣어 학생 앱이나 PDF 학습지로 보냅니다')}
    ${brSection()}
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;align-items:start;${BR ? 'margin-top:16px' : ''}">
    <section class="card col">
      <h2 style="font-size:16px">1. 사진과 문제 정보</h2>
      ${AI ? '' : BR ? `<div class="card tight" style="background:#F3F5FA;border-color:#DCE1EC;font-size:14px;line-height:1.75">
        <b style="color:var(--navy)">사진만 올리면 Claude가 만들어 둬요</b><br>
        ① 틀린 문제 사진을 찍고 교재·쪽·번호 적기<br>
        ② <b>Claude에게 맡기기</b> 누르기<br>
        ③ 1시간마다 확인해서 만들어 두면 '맡긴 사진'에서 불러와 확인 후 보내기</div>` : `<div class="card tight" style="background:#F3F5FA;border-color:#DCE1EC;font-size:14px;line-height:1.75">
        <b style="color:var(--navy)">유사문제는 Claude 채팅에서 만들어요</b><br>
        ① 아래에 교재·쪽·문제 번호를 적고 <b>부탁 글 복사</b><br>
        ② Claude 과외 채팅에 틀린 문제 사진과 부탁 글 보내기<br>
        ③ Claude가 준 답을 복사해서 맨 아래 칸에 붙여 넣기</div>`}
      <label class="f">학생<select class="inp" id="ust">${T.students.map((s) => `<option value="${s.id}" ${s.id === (u.studentId || T.sid) ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
      ${u.imageData ? `<img class="thumb" src="${u.imageData}" alt="찍은 교재 쪽">` : ''}
      <label class="btn block" style="border-style:dashed">${svg('cam')}${u.imageData ? '다른 사진으로 바꾸기' : (BR ? '틀린 문제 사진 찍기' : '틀린 문제 사진 남기기 (선택)')}<input type="file" accept="image/*" capture="environment" id="uimg" class="hide"></label>
      <div class="grid2"><label class="f">교재<input class="inp" data-u="book" value="${esc(u.book)}" placeholder="개념원리 중1-2"></label><label class="f">쪽<input class="inp" data-u="page" value="${esc(u.page)}" inputmode="numeric" placeholder="42"></label></div>
      <label class="f">표시한 문제<input class="inp" data-u="labels" value="${esc(u.labels)}" placeholder="예: 핵심문제 03, 05 · 확인 2"></label>
      <label class="f">단원 (선택)<input class="inp" data-u="unit" value="${esc(u.unit)}" placeholder="예: 삼각형의 합동"></label>
      ${AI ? `<label class="f">원래 문제 옮겨 적기 (선택 · 사진이 흐릴 때)<textarea class="inp" data-u="originalText" placeholder="문제 내용을 적어 두면 더 정확해집니다">${esc(u.originalText)}</textarea></label>` : ''}
      <div class="grid2"><label class="f">문제당 유사문제<select class="inp" data-u="count">${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${n == u.count ? 'selected' : ''}>${n}개</option>`).join('')}</select></label>
        <div class="f">난이도<div class="seg" role="group" aria-label="난이도"><button data-diff="same" aria-pressed="${u.difficulty === 'same'}">같게</button><button data-diff="hard" aria-pressed="${u.difficulty === 'hard'}">조금 어렵게</button></div></div></div>
      ${AI ? `<button class="btn primary block" data-act="gen" ${u.busy ? 'disabled' : ''}>${u.busy ? '만드는 중입니다…' : 'AI로 바로 만들기'}</button>` : BR ? `<button class="btn primary block" data-act="brsend" ${u.busy || !u.imageData ? 'disabled' : ''}>${u.busy ? '보내는 중…' : u.imageData ? 'Claude에게 맡기기' : '먼저 사진을 찍어 주세요'}</button>` : `<button class="btn block" data-act="copyask">부탁 글 복사</button>`}
      ${BR ? '<details><summary class="small muted" style="cursor:pointer;min-height:40px;display:flex;align-items:center">급할 때: 채팅에서 받은 문제 직접 붙여넣기</summary><div class="col" style="gap:12px;margin-top:8px">' : ''}
      <label class="f">${AI ? '또는 채팅에서 받은 유사문제 붙여넣기' : 'Claude가 준 유사문제 붙여넣기'}<textarea class="inp" id="paste" style="min-height:150px" placeholder="여기에 길게 눌러 붙여넣기 하세요&#10;&#10;예)&#10;1. 문제 내용&#10;① … ② … ③ … ④ … ⑤ …&#10;정답: ②&#10;풀이: …">${esc(u.paste || '')}</textarea></label>
      <div class="row" style="flex-wrap:wrap">${navigator.clipboard && navigator.clipboard.readText ? '<button class="btn" data-act="clippaste">복사한 글 붙여넣기</button>' : ''}<button class="btn primary grow" id="pastego" data-act="importpaste" ${(u.paste || '').trim() ? '' : 'disabled'}>${(u.paste || '').trim() ? '붙여 넣은 문제 가져오기' : '먼저 위 칸에 붙여 넣어 주세요'}</button></div>
      <button class="btn ghost sm" data-act="addblank" style="align-self:flex-start">직접 문제 입력하기</button>
      ${BR ? '</div></details>' : ''}
      ${S.mode === 'demo' && !AI ? `<button class="btn ghost block" data-act="gen" ${u.busy ? 'disabled' : ''}>${u.busy ? '만드는 중입니다…' : '체험용 예시 문제로 채워 보기'}</button>` : ''}
    </section>
    <section class="card col">
      <h2 style="font-size:16px">2. 확인하고 보내기 ${u.gen.length ? `<span class="chip">${u.gen.length}문제</span>` : ''}</h2>
      ${u.gen.length ? u.gen.map((p, i) => `<div class="card tight col" style="gap:8px;background:#FCFBF9">
        <div class="row"><span class="chip ${p.difficulty === 'hard' ? 'navy' : ''}">${esc(p.label || '유사 ' + (i + 1))}</span><span class="grow"></span><button class="btn sm ghost danger" data-gdel="${i}">빼기</button></div>
        <label class="f">문제<textarea class="inp" data-g="${i}" data-k="text">${esc(p.text)}</textarea></label>
        ${p.choices ? `<label class="f">보기 (한 줄에 하나)<textarea class="inp" data-g="${i}" data-k="choices" style="min-height:120px">${esc(p.choices.join('\n'))}</textarea></label>` : ''}
        <div class="grid2"><label class="f">정답${p.choices ? ' (번호)' : ''}<input class="inp" data-g="${i}" data-k="answer" value="${esc(p.answer)}"></label><label class="f">단원<input class="inp" data-g="${i}" data-k="unit" value="${esc(p.unit || '')}"></label></div>
        <label class="f">풀이<textarea class="inp" data-g="${i}" data-k="explanation" style="min-height:70px">${esc(p.explanation || '')}</textarea></label></div>`).join('')
        + `<label class="f">학습지 제목<input class="inp" id="wtitle" value="${esc(u.title || ((u.unit || u.gen[0].unit || '오답') + ' · 유사문제'))}"></label>
        <div class="row" style="flex-wrap:wrap"><button class="btn" data-act="genprint">${svg('print')}학습지 PDF</button><button class="btn primary grow" data-act="gensend">학생 앱으로 보내기</button></div>
        <p class="small muted">보내기 전에 정답을 한 번 확인해 주세요.</p>`
        : '<p class="muted">왼쪽에서 유사문제를 붙여 넣고 가져오기를 누르면 여기에 문제가 나옵니다. 고친 뒤 학생 앱으로 보내거나 PDF로 저장할 수 있습니다.</p>'}
    </section></div>`);
}
/* ---------- 유사문제 다리 (구글 드라이브 + 1시간마다 도는 Claude 루틴) ---------- */
const BR_URL = (window.PM_CONFIG && window.PM_CONFIG.driveBridgeUrl) || '';
const BR = !!BR_URL && S.mode === 'live';
async function bridge(action, extra) {
  const { data } = await S.sb.auth.getSession(); const token = data.session && data.session.access_token;
  if (!token) throw new Error('다시 로그인해 주세요');
  const r = await fetch(BR_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, token, apikey: window.PM_CONFIG.supabaseAnonKey, ...(extra || {}) }) });
  const j = await r.json(); if (!j.ok) throw new Error(j.error || '드라이브에 연결하지 못했어요'); return j;
}
async function brRefresh(quiet) {
  if (!BR) return; T.brBusy = true;
  try { T.br = (await bridge('list')).items || []; T.brErr = ''; } catch (x) { T.brErr = x.message; if (!quiet) toast(x.message); }
  T.brBusy = false; if (view === 't-upload') render();
}
function nextHourLabel() { const d = new Date(); d.setMinutes(0, 0, 0); d.setHours(d.getHours() + 1); return d.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' }); }
function brSection() {
  if (!BR) return '';
  const items = T.br || []; const name = (sid) => { const s = T.students.find((x) => x.id === sid); return s ? s.name : '학생'; };
  const ready = items.filter((i) => i.status === 'ready'), wait = items.filter((i) => i.status !== 'ready');
  const where = (m) => esc([m.book, m.page && m.page + '쪽', m.labels].filter(Boolean).join(' ') || '사진');
  return `<section class="card col" style="gap:10px">
    <div class="row"><h2 style="font-size:16px" class="grow">Claude에게 맡긴 사진</h2><button class="btn sm ghost" data-act="brrefresh">${T.brBusy ? '확인 중…' : '새로고침'}</button></div>
    ${T.brErr ? `<p class="small" style="color:var(--bad)">${esc(T.brErr)}</p>` : ''}
    ${ready.map((i) => `<div class="row" style="gap:10px;padding:10px 0;border-top:1px solid var(--line)"><span class="chip navy">완성</span><div class="grow"><p style="font-weight:600">${esc(name(i.meta.studentId))} · ${where(i.meta)}</p><p class="small muted">유사문제가 도착했어요</p></div><button class="btn sm primary" data-brload="${esc(i.id)}">불러오기</button></div>`).join('')}
    ${wait.map((i) => `<div class="row" style="gap:10px;padding:10px 0;border-top:1px solid var(--line)"><span class="chip">만드는 중</span><div class="grow"><p style="font-weight:600">${esc(name(i.meta.studentId))} · ${where(i.meta)}</p><p class="small muted">${nextHourLabel()} 확인 때 만들어 둡니다</p></div></div>`).join('')}
    ${items.length ? '' : '<p class="small muted">아직 맡긴 사진이 없어요. 사진을 올리고 맡기면 1시간 안에 유사문제가 여기 도착합니다.</p>'}
  </section>`;
}
function pasteBtn() {
  const b = document.getElementById('pastego'); if (!b) return; const ok = !!(T.up && (T.up.paste || '').trim());
  b.disabled = !ok; b.textContent = ok ? '붙여 넣은 문제 가져오기' : '먼저 위 칸에 붙여 넣어 주세요';
}
function askText() {
  const u = T.up || {}; const st = T.students.find((s) => s.id === (u.studentId || T.sid));
  const where = [u.book, u.page ? u.page + '쪽' : '', u.labels].filter(Boolean).join(' ');
  return `${st ? st.grade + ' ' : ''}${where || '사진 속 표시한 문제'}${u.unit ? ' (' + u.unit + ')' : ''} 유사문제를 문제마다 ${u.count || 2}개씩, ${u.difficulty === 'hard' ? '조금 어렵게' : '비슷한 난이도로'} 만들어 줘. 앱에 붙여 넣을 형식(번호, ①~⑤ 보기, 정답:, 풀이:)으로 줘.`;
}
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {
    const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (x) {} ta.remove(); return ok;
  }
}
/* 채팅에서 받은 유사문제 글을 문제 목록으로 바꾸기 */
function parseProblems(txt, unit) {
  const out = []; let cur = null;
  const CN = '①②③④⑤';
  const push = () => { if (cur && cur.text.trim()) out.push(cur); cur = null; };
  const start = (t) => { push(); cur = { text: t.trim(), choices: null, answer: '', explanation: '', unit: unit || '', label: '', difficulty: 'same' }; };
  String(txt || '').replace(/\r/g, '').split('\n').forEach((raw) => {
    const line = raw.trim(); if (!line) return;
    let m;
    if ((m = line.match(/^(?:\[?문제\]?\s*[:：]?\s*|\d{1,2}\s*[.)]\s*|Q\d*\s*[.:]\s*)(.*)$/)) && !/^(정답|답|풀이|해설|단원|출처)/.test(line)) { start(m[1]); return; }
    if (!cur) { start(line); return; }
    if ((m = line.match(/^(?:정답|답)\s*[:：]\s*(.*)$/))) { cur.answer = m[1].trim(); return; }
    if ((m = line.match(/^(?:풀이|해설)\s*[:：]\s*(.*)$/))) { cur.explanation = m[1].trim(); return; }
    if ((m = line.match(/^단원\s*[:：]\s*(.*)$/))) { cur.unit = m[1].trim(); return; }
    if ((m = line.match(/^(?:출처|원문제|원래 문제)\s*[:：]\s*(.*)$/))) { cur.label = m[1].trim() + ' 유사'; return; }
    if ((m = line.match(/^난이도\s*[:：]\s*(.*)$/))) { cur.difficulty = /어렵|상|hard/.test(m[1]) ? 'hard' : 'same'; return; }
    if (/[①②③④⑤]/.test(line[0]) || /^보기\s*[:：]/.test(line)) {
      const parts = line.replace(/^보기\s*[:：]\s*/, '').split(/(?=[①②③④⑤])/).map((x) => x.trim()).filter(Boolean);
      cur.choices = (cur.choices || []).concat(parts); return;
    }
    if (cur.explanation) cur.explanation += ' ' + line; else cur.text += '\n' + line;
  });
  push();
  out.forEach((p) => {
    const k = CN.indexOf(p.answer.trim()[0]);
    if (p.choices && k >= 0) p.answer = String(k + 1);
    p.answer = p.answer.replace(/^[(（]|[)）]$/g, '').replace(/\s*(cm|㎝|°|도|개)$/, '').trim();
  });
  return out;
}
async function readImage(file) {
  const url = await new Promise((r) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(file); });
  const img = await new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = url; });
  const k = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.82);
}
function syncGen() {
  document.querySelectorAll('[data-g]').forEach((el) => {
    const p = T.up.gen[+el.dataset.g], k = el.dataset.k;
    p[k] = k === 'choices' ? el.value.split('\n').map((x) => x.trim()).filter(Boolean) : el.value;
  });
  const t = document.getElementById('wtitle'); if (t) T.up.title = t.value;
}
async function genSimilar() {
  const u = T.up; if (AI && !u.labels && !u.imageData && !u.originalText) { toast('사진을 올리거나 표시한 문제를 적어 주세요'); return; }
  u.busy = true; render();
  try {
    const list = await S.similar({ imageData: u.imageData, book: u.book, page: u.page, labels: u.labels, unit: u.unit, originalText: u.originalText, count: Number(u.count), difficulty: u.difficulty });
    syncGen(); u.gen = u.gen.concat(list.map((p) => ({ ...p, label: p.label || (u.labels ? u.labels + ' 유사' : '유사문제') })));
  } catch (x) { toast(x.message || '만들지 못했습니다', 4000); }
  u.busy = false; render();
}
async function sendGen(printOnly) {
  syncGen(); const u = T.up; const sid = u.studentId || T.sid; const st = T.students.find((s) => s.id === sid);
  const probs = u.gen.map((p) => ({ studentId: sid, book: u.book, page: u.page, label: p.label, unit: p.unit || u.unit, text: p.text, choices: p.choices && p.choices.length ? p.choices : null, answer: String(p.answer || '').trim(), explanation: p.explanation, source: 'similar', difficulty: p.difficulty || u.difficulty }));
  if (probs.some((p) => !p.text || !p.answer)) { toast('정답이 비어 있는 문제가 있어요'); return; }
  if (printOnly) { printSheet(u.title || '유사문제', st && st.name, probs); return; }
  try {
    let uploadId = null;
    if (u.imageData) { const up = await S.saveUpload({ studentId: sid, imageData: u.imageData, book: u.book, page: u.page, labels: u.labels, unit: u.unit }); uploadId = up.id; }
    const saved = await S.saveProblems(probs.map((p) => ({ ...p, uploadId: uploadId || undefined })));
    await S.saveWorksheet({ studentId: sid, title: u.title || '유사문제', note: [u.book, u.page && u.page + '쪽', u.labels].filter(Boolean).join(' ') + '의 유사문제', problemIds: saved.map((p) => p.id), createdAt: new Date().toISOString() });
    if (BR && u.bridgeId) { bridge('done', { id: u.bridgeId }).catch(() => {}); T.br = (T.br || []).filter((i) => i.id !== u.bridgeId); }
    T.up = null; T.sid = sid; await loadTB(); toast(`${st ? st.name : '학생'} 앱으로 보냈습니다`); go('t-sheets');
  } catch (x) { toast(x.message || '보내지 못했습니다'); }
}
function vTSheets() {
  const b = T.b; if (!b) return tShell('<p class="muted">학생을 먼저 추가해 주세요.</p>');
  const ws = b.worksheets.slice().sort((a, c) => c.createdAt.localeCompare(a.createdAt));
  const pm = new Map(b.problems.map((p) => [p.id, p]));
  return tShell(`${head('학습지와 결과', '학생이 푼 답과 연습장 필기를 볼 수 있습니다')}${studentPicker()}
    <div class="col">${ws.map((w) => { const p = wsProgress(b, w); const open = T.openWs === w.id; return `<div class="card col" style="gap:10px">
      <div class="row" style="flex-wrap:wrap"><div class="grow"><p style="font-weight:700">${esc(w.title)}</p><p class="small muted">${dayLabel(w.createdAt)} · ${p.total}문제 · 푼 문제 ${p.done} · 맞힌 문제 ${p.right}</p></div>
        <button class="btn sm" data-open="${w.id}">${open ? '접기' : '결과 보기'}</button><button class="btn sm" data-print="${w.id}">${svg('print')}PDF</button><button class="btn sm ghost danger" data-wdel="${w.id}">삭제</button></div>
      ${open ? `<div class="list">${w.problemIds.map((id, i) => { const q = pm.get(id); if (!q) return ''; const at = b.attempts.filter((a) => a.problemId === id && a.worksheetId === w.id).sort((a, c) => c.at.localeCompare(a.at));
        return `<div style="padding:12px 0" class="col"><p style="font-size:15px"><b>${i + 1}.</b> ${esc(q.text)}</p>
        <p class="small muted">정답 ${esc(q.choices ? CIRC[Number(q.answer) - 1] || q.answer : q.answer)} · ${at.length ? at.map((a) => `${timeLabel(a.at)} ${a.correct ? '<b style="color:var(--ok)">맞음</b>' : `<b style="color:var(--bad)">틀림</b>(${esc(q.choices ? CIRC[Number(a.answer) - 1] || a.answer : a.answer)})`}`).join(' → ') : '아직 안 풂'}</p>
        ${at.find((a) => a.scratch) ? `<img class="scr" src="${at.find((a) => a.scratch).scratch}" alt="학생 연습장 필기" loading="lazy">` : ''}</div>`; }).join('')}</div>` : ''}</div>`; }).join('') || '<p class="muted">아직 보낸 학습지가 없습니다. 오답 올리기에서 만들어 보세요.</p>'}</div>`);
}
function vTReport() {
  const b = T.b; if (!b) return tShell('<p class="muted">학생을 먼저 추가해 주세요.</p>');
  const m = T.month, saved = b.reports.find((r) => r.month === m);
  const rep = T.rdraft && T.rdraft.month === m && T.rdraft.sid === T.sid ? T.rdraft : (saved || { studentId: b.student.id, month: m, progress: '', strengths: '', improve: '', plan: '', comment: '' });
  const st = monthStats(b, m);
  const months = [0, 1, 2, 3].map((k) => { let x = thisMonth(); for (let i = 0; i < k; i++) x = prevMonth(x); return x; }).reverse();
  const fld = (id, label, ph, v) => `<label class="f">${label}<textarea class="inp" id="${id}" style="min-height:84px" placeholder="${esc(ph)}">${esc(v || '')}</textarea></label>`;
  return tShell(`${head('월간 보고서', '선생님이 쓴 보고서만 학부모에게 보입니다. 점수와 틀린 개수는 학부모 화면에 나오지 않습니다.', `<button class="btn" data-act="tprintreport">${svg('print')}PDF</button>`)}${studentPicker()}
    <div class="seg" role="group" aria-label="월 선택" style="max-width:420px;margin-bottom:16px">${months.map((x) => `<button data-tmonth="${x}" aria-pressed="${x === m}">${monthLabel(x)}</button>`).join('')}</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px;align-items:start">
      <section class="card col"><div class="row"><h2 style="font-size:16px" class="grow">보고서 쓰기</h2><button class="btn sm" data-act="rdraft">초안 채우기</button></div>
        <p class="small muted">초안 채우기를 누르면 이번 달 기록으로 문장을 넣어 드립니다. 선생님 말투로 고쳐 쓰신 뒤 공개해 주세요.</p>
        ${fld('rpg', '이번 달 학습 내용', '예: 삼각형의 작도와 합동 조건을 배웠습니다.', rep.progress)}
        ${fld('rst', '잘하고 있는 점', '예: 풀이 과정을 차분하게 적는 습관이 자리 잡았습니다.', rep.strengths)}
        ${fld('rim', '함께 보완할 점', '예: 서술형에서 조건을 빠뜨리지 않도록 연습하고 있습니다.', rep.improve)}
        ${fld('rp', '다음 달 계획', '예: 이등변삼각형의 성질, 서술형 연습', rep.plan)}
        ${fld('rc', '선생님 말씀 (선택)', '학부모님께 전하고 싶은 말씀', rep.comment)}
        <p class="small muted">${saved && saved.publishedAt ? `학부모에게 공개됨 · ${dayLabel(saved.publishedAt)}` : `아직 공개 전 · 저장해 두면 ${m < thisMonth() ? '다음' : '다음 달'} 1일 오전 9시에 공개됩니다. 비어 있으면 공개되지 않습니다.`}</p>
        <div class="row"><button class="btn grow" data-act="savereport">저장</button><button class="btn primary grow" data-act="pubreport">${saved && saved.publishedAt ? '고친 내용 반영' : '지금 학부모에게 공개'}</button></div></section>
      <div class="col" style="gap:16px">
        ${analysisHtml(b, m)}
        <div><p class="small muted" style="margin-bottom:8px">학부모 화면 미리보기</p>${reportHtml(b, m, rep)}</div>
      </div></div>`);
}
function vTLessons() {
  const b = T.b; if (!b) return tShell('<p class="muted">학생을 먼저 추가해 주세요.</p>');
  const ls = b.lessons.slice().sort((a, c) => c.date.localeCompare(a.date));
  return tShell(`${head('수업 기록', '출석은 학부모 보고서에 들어갑니다. 앞으로 잡힌 수업은 학생 홈에 다음 수업으로 보입니다.')}${studentPicker()}
    <form id="lform" class="card row" style="flex-wrap:wrap;align-items:flex-end;margin-bottom:14px">
      <label class="f" style="width:170px">날짜<input class="inp" type="date" id="ld" value="${PMStore.ymd(new Date())}" required></label>
      <label class="f" style="width:140px">출석<select class="inp" id="la"><option value="1">출석</option><option value="0">결석</option></select></label>
      <label class="f grow">메모<input class="inp" id="lm" placeholder="예: 보강, 진도 42쪽까지"></label><button class="btn primary">기록</button></form>
    <div class="card list" style="padding:4px 18px">${ls.map((l) => `<div class="li"><span class="badge ${l.attended ? 'n' : ''}">${l.attended ? '출석' : '결석'}</span><div class="grow"><p style="font-weight:500">${dayLabel(l.date)}</p>${l.note ? `<p class="small muted">${esc(l.note)}</p>` : ''}</div><button class="btn sm ghost danger" data-ldel="${l.id}">지우기</button></div>`).join('') || '<p class="li muted">아직 기록이 없습니다.</p>'}</div>`);
}
function vTSettings() {
  return tShell(`${head('설정')}<div class="col" style="max-width:560px">
    <section class="card col"><h2 style="font-size:16px">연결 상태</h2><p>${S.mode === 'demo' ? '<span class="chip gray">체험판</span> 자료가 이 기기 브라우저에만 저장됩니다. 학생·학부모가 각자 폰으로 쓰려면 실제 버전 설정이 필요합니다.' : '<span class="chip ok">실제 버전</span> 수파베이스에 저장됩니다.'}</p></section>
    <section class="card col"><h2 style="font-size:16px">선생님 비밀번호 바꾸기</h2><form id="pwf" class="row"><input class="inp grow" type="password" id="npw" minlength="4" autocomplete="new-password" placeholder="새 비밀번호" required><button class="btn primary">바꾸기</button></form></section>
    ${S.mode === 'demo' ? `<section class="card col"><h2 style="font-size:16px">체험 자료 처음으로</h2><p class="small muted">예시 학생과 기록을 처음 상태로 되돌립니다.</p><button class="btn danger" data-act="reset">처음으로 되돌리기</button></section>` : ''}
  </div>`);
}

/* ---------- 불러오기 ---------- */
async function loadT() { T.students = await S.students(); if (!T.sid || !T.students.some((s) => s.id === T.sid)) T.sid = T.students[0] ? T.students[0].id : null; await loadTB(); }
async function loadTB() { T.b = T.sid ? await S.teacherBundle(T.sid) : null; }

const VIEWS = { login: vLogin, home: vHome, sheets: vSheets, wrongs: vWrongs, record: vRecord, solve: vSolve, done: vDone, report: vReport,
  't-students': vTStudents, 't-upload': vTUpload, 't-sheets': vTSheets, 't-report': vTReport, 't-lessons': vTLessons, 't-settings': vTSettings };
const ROLE_OF = (v) => v === 'login' ? null : v.startsWith('t-') ? 'teacher' : v === 'report' ? 'parent' : 'student';
async function go(v) {
  const need = ROLE_OF(v);
  if (need && (!sess || (sess.role !== need && !(v === 'solve' || v === 'done')))) v = sess ? (sess.role === 'teacher' ? 't-students' : sess.role === 'parent' ? 'report' : 'home') : 'login';
  view = v;
  try {
    if (sess && sess.role === 'teacher' && v.startsWith('t-')) { if (!T.students.length) await loadT(); }
    else if (sess && sess.role !== 'teacher' && v !== 'solve' && v !== 'done') B = await S.bundle(sess);
  } catch (x) { sess = null; saveSess(); view = 'login'; toast(x.message || '다시 로그인해 주세요'); }
  if (location.hash.slice(1) !== view && view !== 'solve' && view !== 'done') history.replaceState(null, '', '#' + view);
  if (view === 't-upload' && BR && !T.brBusy) setTimeout(() => brRefresh(true), 0);
  render(); window.scrollTo(0, 0);
}
function render() {
  $app.innerHTML = VIEWS[view]();
  if (view === 'solve') mountPad();
}

/* ---------- 누르기 처리 ---------- */
document.addEventListener('submit', (e) => {
  if (e.target.id === 'lf') return doLogin(e);
  if (e.target.id === 'lform') { e.preventDefault(); S.saveLesson({ studentId: T.sid, date: document.getElementById('ld').value, attended: document.getElementById('la').value === '1', note: document.getElementById('lm').value }).then(loadTB).then(() => { toast('기록했습니다'); render(); }); }
  if (e.target.id === 'pwf') { e.preventDefault(); S.setTeacherPassword(document.getElementById('npw').value).then(() => toast('비밀번호를 바꿨습니다')).catch((x) => toast(x.message)); }
});
document.addEventListener('input', (e) => {
  const k = e.target.dataset.u; if (k && T.up) T.up[k] = e.target.value;
  if (e.target.id === 'paste' && T.up) { T.up.paste = e.target.value; pasteBtn(); }
});
document.addEventListener('change', async (e) => {
  if (e.target.id === 'tsel') { T.sid = e.target.value; T.openWs = null; await loadTB(); render(); }
  if (e.target.id === 'ust') { T.up.studentId = e.target.value; const s = T.students.find((x) => x.id === e.target.value); T.up.book = (s && s.book) || T.up.book; render(); }
  if (e.target.id === 'uimg' && e.target.files[0]) { try { T.up.imageData = await readImage(e.target.files[0]); } catch (x) { toast('사진을 읽지 못했습니다'); } render(); }
});
document.addEventListener('click', async (e) => {
  const t = e.target.closest('button,[data-go]'); if (!t) return;
  const d = t.dataset;
  if (d.go) { if (view === 'solve' && solve) {} go(d.go); return; }
  if (d.role) { loginRole = d.role; render(); return; }
  if (d.month) { pMonth = d.month; render(); return; }
  if (d.tmonth) { T.month = d.tmonth; render(); return; }
  if (d.diff) { T.up.difficulty = d.diff; render(); return; }
  if (d.brload) {
    const it = (T.br || []).find((i) => i.id === d.brload); if (!it) return;
    const m = it.meta || {}; const list = parseProblems(it.result, m.unit);
    if (!list.length) { toast('도착한 글에서 문제를 못 읽었어요. 드라이브 2_완성 폴더의 글을 확인해 주세요', 3600); return; }
    list.forEach((p) => { if (!p.label) p.label = m.labels ? m.labels + ' 유사' : '유사문제'; });
    T.up = { studentId: m.studentId || T.sid, imageData: '', book: m.book || '', page: m.page || '', labels: m.labels || '', unit: m.unit || '', originalText: '', count: m.count || 2, difficulty: m.difficulty || 'same', gen: list, busy: false, bridgeId: it.id };
    if (m.studentId && m.studentId !== T.sid) { T.sid = m.studentId; await loadTB(); }
    render(); toast(`${list.length}문제를 불러왔어요. 정답 확인 후 보내 주세요`);
    bridge('image', { id: it.id }).then((r) => { if (T.up && T.up.bridgeId === it.id && r.image) { T.up.imageData = r.image; render(); } }).catch(() => {});
    return;
  }
  if (d.edit) { studentForm(T.students.find((s) => s.id === d.edit)); return; }
  if (d.goupload) { T.sid = d.goupload; T.up = null; await loadTB(); go('t-upload'); return; }
  if (d.open) { T.openWs = T.openWs === d.open ? null : d.open; render(); return; }
  if (d.gdel !== undefined) { syncGen(); T.up.gen.splice(+d.gdel, 1); render(); return; }
  if (d.wdel) { ask('이 학습지를 지울까요? 학생 앱에서도 사라집니다.', '삭제', async () => { await S.deleteWorksheet(d.wdel); await loadTB(); render(); }, true); return; }
  if (d.ldel) { await S.deleteLesson(d.ldel); await loadTB(); render(); return; }
  if (d.solve) {
    const ws = B.worksheets.find((w) => w.id === d.solve); const pm = new Map(B.problems.map((p) => [p.id, p]));
    startSolve(ws.problemIds.map((id) => ({ p: pm.get(id), ws: ws.id })).filter((x) => x.p), ws.title, 'sheet'); return;
  }
  if (d.print) {
    const b = sess.role === 'teacher' ? T.b : B; const ws = b.worksheets.find((w) => w.id === d.print); const pm = new Map(b.problems.map((p) => [p.id, p]));
    printSheet(ws.title, b.student.name, ws.problemIds.map((id) => pm.get(id)).filter(Boolean).map((p) => ({ ...p, answer: p.answer ?? '', explanation: p.explanation ?? '' }))); return;
  }
  if (d.pick) { solve.pick[solve.items[solve.i].p.id] = d.pick; document.querySelectorAll('[data-pick]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.pick === d.pick)); return; }
  if (d.tool) { solve.tool = d.tool; document.querySelectorAll('[data-tool]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tool === d.tool)); return; }
  switch (d.act) {
    case 'logout': sess = null; saveSess(); B = null; T.students = []; T.b = null; T.up = null; if (S.sb) S.sb.auth.signOut(); go('login'); break;
    case 'undo': (solve.strokes[solve.items[solve.i].p.id] || []).pop(); solve.redraw(); break;
    case 'clear': (solve.strokes[solve.items[solve.i].p.id] || []).length = 0; solve.redraw(); break;
    case 'submit': submitAnswer(); break;
    case 'next': solve.i++; render(); break;
    case 'prev': solve.i--; render(); break;
    case 'finish': view = 'done'; render(); break;
    case 'exitsolve': go(sess.role === 'teacher' ? 't-sheets' : 'home'); break;
    case 'retry': { const w = wrongList(B).filter((x) => !x.fixed); startSolve(w.map((x) => ({ p: x.p, ws: x.ws })), '오답 다시 풀기', 'retry'); break; }
    case 'printreport': { const rep = B.reports.find((r) => r.month === pMonth && r.publishedAt); doPrint(reportHtml(B, pMonth, rep, true)); break; }
    case 'tprintanalysis': doPrint(analysisHtml(T.b, T.month, true)); break;
    case 'tprintreport': { const rep = T.b.reports.find((r) => r.month === T.month); doPrint(reportHtml(T.b, T.month, rep, true)); break; }
    case 'addstudent': studentForm(null); break;
    case 'padbig': solve.big = !solve.big; render(); break;
    case 'gen': genSimilar(); break;
    case 'brrefresh': brRefresh(); break;
    case 'brsend': { syncGen(); const u = T.up; if (!u.imageData) { toast('사진을 먼저 찍어 주세요'); break; }
      const sid = u.studentId || T.sid; const st = T.students.find((s) => s.id === sid);
      u.busy = true; render();
      try {
        const id = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
        await bridge('request', { id, image: u.imageData, meta: { studentId: sid, grade: st ? st.grade : '', book: u.book, page: u.page, labels: u.labels, unit: u.unit, count: u.count, difficulty: u.difficulty } });
        T.up = null; toast(`맡겼어요. ${nextHourLabel()} 확인 때 만들어 둘게요`, 3600); await brRefresh(true);
      } catch (x) { u.busy = false; toast(x.message); }
      render(); break; }
    case 'copyask': { syncGen(); const ok = await copyText(askText()); toast(ok ? '복사했어요. Claude 과외 채팅에 사진과 함께 붙여 넣어 보내세요' : '복사가 안 됐어요. 교재·쪽·번호를 채팅에 직접 적어 보내 주세요', 3600); break; }
    case 'clippaste': { try { const t = await navigator.clipboard.readText(); if (!t.trim()) { toast('복사한 글이 없어요. Claude 답을 먼저 복사해 주세요'); break; }
        const ta = document.getElementById('paste'); ta.value = t; T.up.paste = t; pasteBtn(); } catch (x) { toast('칸을 길게 눌러 붙여넣기 해 주세요'); } break; }
    case 'importpaste': { syncGen(); const txt = document.getElementById('paste').value; const list = parseProblems(txt, T.up.unit);
      if (!txt.trim()) { toast('Claude 채팅에서 받은 유사문제를 먼저 붙여 넣어 주세요'); break; }
      if (!list.length) { toast('문제 모양을 못 읽었어요. 1. 2. 처럼 번호로 시작하는 Claude 답을 그대로 붙여 넣어 주세요', 3600); break; }
      list.forEach((p) => { if (!p.label) p.label = T.up.labels ? T.up.labels + ' 유사' : '유사문제'; });
      T.up.gen = T.up.gen.concat(list); T.up.paste = ''; const miss = list.filter((p) => !p.answer).length; render();
      toast(`${list.length}문제를 가져왔어요` + (miss ? ` · 정답이 빈 문제 ${miss}개` : '')); break; }
    case 'addblank': syncGen(); T.up.gen.push({ text: '', choices: ['① ', '② ', '③ ', '④ ', '⑤ '], answer: '', explanation: '', unit: T.up.unit, label: T.up.labels ? T.up.labels + ' 유사' : '직접 입력', difficulty: 'same' }); render(); break;
    case 'genprint': sendGen(true); break;
    case 'gensend': sendGen(false); break;
    case 'rdraft': { const cur = readReportForm(); const dr = reportDraft(T.b, T.month);
      T.rdraft = { ...cur, progress: cur.progress || dr.progress, strengths: cur.strengths || dr.strengths, improve: cur.improve || dr.improve, sid: T.sid, month: T.month };
      render(); toast('빈 칸에 초안을 넣었습니다. 고쳐 쓰신 뒤 저장해 주세요'); break; }
    case 'savereport': case 'pubreport': {
      const old = T.b.reports.find((r) => r.month === T.month) || {};
      const f = readReportForm();
      if (d.act === 'pubreport' && !(f.progress || f.strengths || f.improve || f.plan || f.comment)) { toast('보고서 내용을 먼저 써 주세요'); break; }
      const r = { ...old, studentId: T.sid, month: T.month, progress: f.progress, strengths: f.strengths, improve: f.improve, plan: f.plan, comment: f.comment };
      if (d.act === 'pubreport') r.publishedAt = new Date().toISOString();
      try { await S.saveReport(r); T.rdraft = null; await loadTB(); toast(d.act === 'pubreport' ? '학부모에게 공개했습니다' : '저장했습니다'); render(); } catch (x) { toast(x.message); }
      break; }
    case 'reset': ask('체험 자료를 처음 상태로 되돌릴까요?', '되돌리기', async () => { S.reset(); await loadT(); render(); toast('처음 상태로 되돌렸습니다'); }, true); break;
  }
});
window.addEventListener('hashchange', () => { const v = location.hash.slice(1); if (VIEWS[v] && v !== view && v !== 'solve' && v !== 'done') go(v); });

/* 시작 */
(async () => {
  if (S.mode === 'live') {
    const { data } = await S.sb.auth.getSession();
    if (sess && sess.role === 'teacher' && !data.session) { sess = null; saveSess(); }
    else if (!sess && data.session) await S.sb.auth.signOut();  // '로그인 유지'를 끈 선생님이 브라우저를 다시 연 경우
  }
  const h = location.hash.slice(1);
  go(VIEWS[h] && h !== 'solve' && h !== 'done' ? h : (sess ? (sess.role === 'teacher' ? 't-students' : sess.role === 'parent' ? 'report' : 'home') : 'login'));
})();
}
