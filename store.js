/* 프라이빗수학 데이터 저장소
   - DemoStore: 이 기기 브라우저에만 저장 (체험판)
   - SupaStore: 수파베이스에 저장 (실제 버전, config.js에 값이 있을 때)
   두 저장소는 똑같은 함수를 가지고 있어서 화면 코드는 어느 쪽이든 그대로 씁니다. */
(function () {
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'id' + Date.now().toString(36) + Math.random().toString(36).slice(2));
  const norm = (s) => String(s ?? '').replace(/\s+/g, '').replace(/cm|㎝|개|도|°/g, '').toLowerCase();
  const isRight = (p, ans) => norm(p.answer) !== '' && norm(p.answer) === norm(ans);
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());

  /* ---------- 체험판용 유사문제 만들기 (AI 없이 정해진 틀로) ---------- */
  const LETTERS = [['A', 'B', 'C', 'D', 'E', 'F'], ['P', 'Q', 'R', 'S', 'T', 'U'], ['K', 'L', 'M', 'X', 'Y', 'Z']];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const CONG = ['① SSS 합동', '② SAS 합동', '③ ASA 합동', '④ AAA 합동', '⑤ 합동이라고 할 수 없다'];
  function demoSimilar(req) {
    const out = [];
    const n = Math.max(1, Math.min(5, req.count || 2));
    const hard = req.difficulty === 'hard';
    const makers = [
      () => { const [a, b, c, d, e, f] = pick(LETTERS); return {
        text: `△${a}${b}${c}와 △${d}${e}${f}에서 ${a}${b} = ${d}${e}, ${b}${c} = ${e}${f}, ∠${b} = ∠${e}일 때, 두 삼각형은 어떤 합동 조건으로 합동인가?`,
        choices: CONG, answer: '2', explanation: `∠${b}와 ∠${e}는 두 변 사이에 끼인각이므로 SAS 합동입니다.` }; },
      () => { const [a, b, c, d, e, f] = pick(LETTERS); return {
        text: `△${a}${b}${c}와 △${d}${e}${f}에서 ${b}${c} = ${e}${f}, ∠${b} = ∠${e}, ∠${c} = ∠${f}일 때, 두 삼각형은 어떤 합동 조건으로 합동인가?`,
        choices: CONG, answer: '3', explanation: `한 변 ${b}${c}와 그 양 끝 각이 같으므로 ASA 합동입니다.` }; },
      () => { const [a, b, c, d, e, f] = pick(LETTERS); return {
        text: `△${a}${b}${c}와 △${d}${e}${f}에서 ${a}${b} = ${d}${e}, ${b}${c} = ${e}${f}일 때, SAS 합동이 되려면 어떤 조건이 더 필요한가?`,
        choices: [`① ∠${a} = ∠${d}`, `② ∠${b} = ∠${e}`, `③ ∠${c} = ∠${f}`, `④ ${a}${c} = ${d}${f}`, `⑤ ∠${a} = ∠${f}`], answer: '2',
        explanation: `두 변 ${a}${b}, ${b}${c} 사이에 끼인각은 ∠${b}이므로 ∠${b} = ∠${e}가 필요합니다.` }; },
      () => { const [a, b, c, d, e, f] = pick(LETTERS); const x = rnd(4, 9), y = x + rnd(1, 4), z = rnd(x + 1, x + y - 1); return {
        text: `△${a}${b}${c} ≡ △${d}${e}${f}이고 ${a}${b} = ${x}cm, ${b}${c} = ${y}cm, ${c}${a} = ${z}cm일 때, ${e}${f}의 길이는 몇 cm인가?`,
        choices: null, answer: String(y), explanation: `${e}${f}의 대응변은 ${b}${c}이므로 ${y}cm입니다.` }; },
      () => { const [a, b, c, d] = pick(LETTERS); return {
        text: `사각형 ${a}${b}${c}${d}에서 ${a}${b} = ${d}${c}, ∠${a}${b}${c} = ∠${d}${c}${b}일 때, △${a}${b}${c} ≡ △${d}${c}${b}임을 보이는 합동 조건은?` + (hard ? ' (단, 그 이유도 생각해 보시오.)' : ''),
        choices: CONG, answer: '2', explanation: `${b}${c}는 공통인 변이고, ${a}${b} = ${d}${c}, 끼인각이 같으므로 SAS 합동입니다.` }; },
      () => { const [a, b, c, d, e, f] = pick(LETTERS); const g = rnd(35, 75), h = rnd(40, 80); return {
        text: `△${a}${b}${c} ≡ △${d}${e}${f}이고 ∠${a} = ${g}°, ∠${b} = ${h}°일 때, ∠${f}의 크기는 몇 도인가?`,
        choices: null, answer: String(180 - g - h), explanation: `∠${f}의 대응각은 ∠${c} = 180° − ${g}° − ${h}° = ${180 - g - h}°입니다.` }; }
    ];
    const order = makers.map((m, i) => i).sort(() => Math.random() - 0.5);
    for (let i = 0; i < n; i++) {
      const p = makers[order[i % order.length]]();
      out.push({ ...p, unit: req.unit || '삼각형의 합동', difficulty: req.difficulty || 'same' });
    }
    return out;
  }

  /* ---------- 체험판 처음 데이터 ---------- */
  function seed() {
    const sid = 's-hajun';
    const now = new Date();
    const y = now.getFullYear(), m = now.getMonth();
    const problems = [], attempts = [], worksheets = [], lessons = [];
    const base = [
      ['두 삼각형에서 대응하는 세 변의 길이가 각각 같을 때 두 삼각형은 어떤 합동 조건으로 합동인가?', CONG, '1', '세 변이 각각 같으면 SSS 합동입니다.'],
      ['△ABC와 △DEF에서 AB = DE, BC = EF, ∠B = ∠E일 때, 두 삼각형은 어떤 합동 조건으로 합동인가?', CONG, '2', '∠B와 ∠E는 끼인각이므로 SAS 합동입니다.'],
      ['사각형 ABCD에서 AB = DC, ∠ABC = ∠DCB일 때, △ABC ≡ △DCB임을 보이는 데 쓰이는 합동 조건으로 알맞은 것은?', CONG, '2', 'BC는 공통인 변, AB = DC, 끼인각 ∠B = ∠C이므로 SAS 합동입니다.'],
      ['△ABC와 △DEF에서 BC = EF, ∠B = ∠E, ∠C = ∠F일 때, 두 삼각형은 어떤 합동 조건으로 합동인가?', CONG, '3', '한 변과 양 끝 각이 같으므로 ASA 합동입니다.'],
      ['△ABC와 △DEF에서 AB = DE, BC = EF일 때, SAS 합동이 되려면 어떤 조건이 더 필요한가?', ['① ∠A = ∠D', '② ∠B = ∠E', '③ ∠C = ∠F', '④ AC = DF', '⑤ ∠A = ∠F'], '2', '끼인각 ∠B = ∠E가 필요합니다.'],
      ['△ABC ≡ △DEF이고 AB = 5cm, BC = 7cm, CA = 6cm일 때, EF의 길이는 몇 cm인가?', null, '7', 'EF의 대응변은 BC이므로 7cm입니다.']
    ];
    const wsNow = { id: 'w-cong', studentId: sid, title: '삼각형의 합동 · 유사문제', note: '개념원리 중1-2 42쪽 핵심문제 03, 05의 유사문제', problemIds: [], createdAt: new Date(y, m, Math.max(1, now.getDate() - 1), 21, 12).toISOString() };
    base.forEach((b, i) => {
      const id = 'p-cong-' + (i + 1);
      problems.push({ id, studentId: sid, book: '개념원리 중1-2', page: '42', label: i < 3 ? '핵심문제 03 유사' : '핵심문제 05 유사', unit: '삼각형의 합동', text: b[0], choices: b[1], answer: b[2], explanation: b[3], source: 'similar', difficulty: 'same', createdAt: wsNow.createdAt });
      wsNow.problemIds.push(id);
    });
    attempts.push({ id: uid(), worksheetId: 'w-cong', problemId: 'p-cong-1', studentId: sid, answer: '1', correct: true, scratch: '', at: new Date(y, m, now.getDate(), 16, 3).toISOString() });
    attempts.push({ id: uid(), worksheetId: 'w-cong', problemId: 'p-cong-2', studentId: sid, answer: '3', correct: false, scratch: '', at: new Date(y, m, now.getDate(), 16, 8).toISOString() });
    worksheets.push(wsNow);
    // 지난 학습 기록 (이번 달과 지난달)
    const units = [['점·선·면·각', 0.94], ['위치 관계', 0.88], ['평행선의 성질', 0.86], ['간단한 작도', 0.79], ['삼각형의 합동', 0.68]];
    [m - 1, m].forEach((mm, mi) => {
      units.forEach(([u, acc], ui) => {
        const wid = 'w-' + mi + '-' + ui;
        const day = Math.min(27, 3 + ui * 5);
        const ws = { id: wid, studentId: sid, title: u + ' 연습', note: '수업 복습 학습지', problemIds: [], createdAt: new Date(y, mm, day, 20).toISOString() };
        for (let k = 0; k < 8; k++) {
          const pid = 'p-' + mi + '-' + ui + '-' + k;
          problems.push({ id: pid, studentId: sid, book: '개념원리 중1-2', page: String(10 + ui * 8 + k), label: '확인 ' + (k + 1), unit: u, text: u + ' 확인 문제 ' + (k + 1), choices: null, answer: String(k + 1), explanation: '', source: 'history', difficulty: 'same', createdAt: ws.createdAt });
          ws.problemIds.push(pid);
          const a = acc - (mi === 0 ? 0.06 : 0);
          attempts.push({ id: uid(), worksheetId: wid, problemId: pid, studentId: sid, answer: '', correct: ((k * 37 + ui * 11) % 100) / 100 < a, scratch: '', at: new Date(y, mm, day + 1, 17, k).toISOString() });
        }
        worksheets.push(ws);
      });
      [3, 6, 10, 13, 17, 20, 24].forEach((d) => {
        const dt = new Date(y, mm, d);
        if (mi === 1 && dt > now) return;
        lessons.push({ id: uid(), studentId: sid, date: ymd(dt), attended: true, note: '' });
      });
    });
    const students = [
      { id: sid, name: '이하준', grade: '중1', mode: '1:1', book: '개념원리 중1-2', pin: '1234', parentPin: '5678', nextClass: '토요일 오후 2:00', memo: '체험용 예시 학생' }
    ];
    const pmon = (() => { const d = new Date(y, m - 1, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); })();
    const reports = [{ id: 'r-demo', studentId: sid, month: pmon, progress: '이번 달은 기본 도형과 작도를 마무리하고 삼각형의 합동 조건을 배웠습니다.', strengths: '작도 순서를 정확하게 이해하고 있으며, 풀이 과정을 차분하게 적는 습관이 자리 잡았습니다.', improve: '합동 조건을 고를 때 대응하는 변과 각을 짝짓는 연습을 조금 더 하고 있습니다.', plan: '삼각형의 합동 마무리, 다각형의 성질', comment: '꾸준히 성실하게 참여하고 있습니다. 다음 달에도 잘 이끌어 가겠습니다.', publishedAt: new Date(y, m, 1, 9).toISOString() }];
    return { teacher: { id: 'teacher', password: '0000' }, students, problems, worksheets, attempts, lessons, reports, uploads: [] };
  }

  class DemoStore {
    constructor() {
      this.mode = 'demo';
      this.key = 'pm_demo_v2';
      let d = null;
      try { d = JSON.parse(localStorage.getItem(this.key) || 'null'); } catch (e) { d = null; }
      this.d = d && d.students ? d : seed();
      this.save();
    }
    save() { try { localStorage.setItem(this.key, JSON.stringify(this.d)); } catch (e) { /* 저장 공간이 없으면 이번 화면에서만 유지 */ } }
    reset() { this.d = seed(); this.save(); }
    up(col, obj) {
      const a = this.d[col]; const i = a.findIndex((x) => x.id === obj.id);
      if (!obj.id) obj.id = uid();
      if (i >= 0) a[i] = { ...a[i], ...obj }; else a.push(obj);
      this.save(); return obj;
    }
    async teacherLogin(id, pw) {
      if (String(pw) !== String(this.d.teacher.password)) throw new Error('비밀번호가 맞지 않습니다');
      return { role: 'teacher' };
    }
    async setTeacherPassword(pw) { this.d.teacher.password = String(pw); this.save(); }
    async studentLogin(role, name, pin) {
      const s = this.d.students.find((x) => x.name.replace(/\s/g, '') === String(name).replace(/\s/g, ''));
      const ok = s && String(role === 'parent' ? s.parentPin : s.pin) === String(pin);
      if (!ok) throw new Error('이름이나 비밀번호가 맞지 않습니다');
      return { role, studentId: s.id, token: 'demo' };
    }
    bundleFor(sid, full) {
      const d = this.d;
      const student = d.students.find((s) => s.id === sid);
      const worksheets = d.worksheets.filter((w) => w.studentId === sid);
      const ids = new Set(worksheets.flatMap((w) => w.problemIds));
      return {
        student,
        worksheets,
        problems: d.problems.filter((p) => ids.has(p.id) || (full && p.studentId === sid)),
        attempts: d.attempts.filter((a) => a.studentId === sid),
        lessons: d.lessons.filter((l) => l.studentId === sid),
        reports: d.reports.filter((r) => r.studentId === sid),
        uploads: full ? d.uploads.filter((u) => u.studentId === sid) : []
      };
    }
    async bundle(sess) { return this.bundleFor(sess.studentId, false); }
    async submit(sess, a) {
      const p = this.d.problems.find((x) => x.id === a.problemId);
      const att = { id: uid(), worksheetId: a.worksheetId, problemId: a.problemId, studentId: sess.studentId, answer: a.answer, correct: isRight(p, a.answer), scratch: a.scratch || '', at: new Date().toISOString() };
      this.d.attempts.push(att); this.save(); return att;
    }
    async students() { return this.d.students.slice(); }
    async saveStudent(s) { return this.up('students', s); }
    async deleteStudent(id) {
      const d = this.d;
      ['students'].forEach((c) => { d[c] = d[c].filter((x) => x.id !== id); });
      ['problems', 'worksheets', 'attempts', 'lessons', 'reports', 'uploads'].forEach((c) => { d[c] = d[c].filter((x) => x.studentId !== id); });
      this.save();
    }
    async teacherBundle(sid) { return this.bundleFor(sid, true); }
    async saveUpload(u) { return this.up('uploads', u); }
    async saveProblems(list) { return list.map((p) => this.up('problems', p)); }
    async saveWorksheet(w) { return this.up('worksheets', w); }
    async deleteWorksheet(id) { this.d.worksheets = this.d.worksheets.filter((w) => w.id !== id); this.save(); }
    async saveLesson(l) { return this.up('lessons', l); }
    async deleteLesson(id) { this.d.lessons = this.d.lessons.filter((l) => l.id !== id); this.save(); }
    async saveReport(r) { return this.up('reports', r); }
    async similar(req) { await new Promise((r) => setTimeout(r, 900)); return demoSimilar(req); }
    exportAll() { return JSON.stringify(this.d, null, 1); }
  }

  /* ---------- 실제 버전: 수파베이스 ---------- */
  const toRow = { students: { parentPin: 'parent_pin', nextClass: 'next_class' } };
  const camel = (o) => { const r = {}; for (const k in o) r[k.replace(/_([a-z])/g, (_, c) => c.toUpperCase())] = o[k]; return r; };
  const snake = (o) => { const r = {}; for (const k in o) { if (o[k] === undefined) continue; r[k.replace(/[A-Z]/g, (c) => '_' + c.toLowerCase())] = o[k]; } return r; };
  class SupaStore {
    constructor(cfg) {
      this.mode = 'live';
      this.sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { persistSession: true } });
    }
    async q(p) { const { data, error } = await p; if (error) throw new Error(error.message); return data; }
    async teacherLogin(id, pw) {
      const email = id.includes('@') ? id : id + '@privatemath.local';
      await this.q(this.sb.auth.signInWithPassword({ email, password: pw }));
      return { role: 'teacher' };
    }
    async setTeacherPassword(pw) { await this.q(this.sb.auth.updateUser({ password: pw })); }
    async studentLogin(role, name, pin) {
      const r = await this.q(this.sb.rpc('pm_login', { p_role: role, p_name: name, p_pin: String(pin) }));
      if (!r || !r.token) throw new Error('이름이나 비밀번호가 맞지 않습니다');
      return { role, studentId: r.student_id, token: r.token };
    }
    fix(b) {
      return {
        student: b.student ? camel(b.student) : null,
        worksheets: (b.worksheets || []).map(camel), problems: (b.problems || []).map(camel), attempts: (b.attempts || []).map(camel),
        lessons: (b.lessons || []).map(camel), reports: (b.reports || []).map(camel), uploads: (b.uploads || []).map(camel)
      };
    }
    async bundle(sess) { return this.fix(await this.q(this.sb.rpc('pm_bundle', { p_token: sess.token }))); }
    async submit(sess, a) {
      return camel(await this.q(this.sb.rpc('pm_submit', { p_token: sess.token, p_worksheet: a.worksheetId, p_problem: a.problemId, p_answer: String(a.answer ?? ''), p_scratch: a.scratch || '' })));
    }
    async students() { return (await this.q(this.sb.from('students').select('*').order('name'))).map(camel); }
    async upsert(t, o) { const row = snake(o); if (!row.id) delete row.id; return camel((await this.q(this.sb.from(t).upsert(row).select().single()))); }
    async saveStudent(s) { return this.upsert('students', s); }
    async deleteStudent(id) { await this.q(this.sb.from('students').delete().eq('id', id)); }
    async teacherBundle(sid) {
      const one = (t) => this.q(this.sb.from(t).select('*').eq('student_id', sid));
      const [st, worksheets, problems, attempts, lessons, reports, uploads] = await Promise.all([
        this.q(this.sb.from('students').select('*').eq('id', sid).single()), one('worksheets'), one('problems'), one('attempts'), one('lessons'), one('reports'), one('uploads')]);
      return this.fix({ student: st, worksheets, problems, attempts, lessons, reports, uploads });
    }
    async saveUpload(u) { return this.upsert('uploads', u); }
    async saveProblems(list) { const out = []; for (const p of list) out.push(await this.upsert('problems', p)); return out; }
    async saveWorksheet(w) { return this.upsert('worksheets', w); }
    async deleteWorksheet(id) { await this.q(this.sb.from('worksheets').delete().eq('id', id)); }
    async saveLesson(l) { return this.upsert('lessons', l); }
    async deleteLesson(id) { await this.q(this.sb.from('lessons').delete().eq('id', id)); }
    async saveReport(r) { return this.upsert('reports', r); }
    async similar(req) {
      const { data, error } = await this.sb.functions.invoke('similar', { body: req });
      if (error) throw new Error('유사문제를 만들지 못했습니다: ' + error.message);
      if (!data || !Array.isArray(data.problems)) throw new Error((data && data.error) || '유사문제를 만들지 못했습니다');
      return data.problems;
    }
    exportAll() { return ''; }
  }

  window.PMStore = {
    create() {
      const c = window.PM_CONFIG || {};
      const demo = /[?&]demo(=|&|$)/.test(location.search);  // 주소 끝에 ?demo 를 붙이면 체험판 (예시 학생, 이 기기에만 저장)
      if (!demo && c.supabaseUrl && c.supabaseAnonKey && window.supabase) return new SupaStore(c);
      return new DemoStore();
    },
    isRight, ymd, uid
  };
})();
