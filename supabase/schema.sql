-- 프라이빗수학 앱 — 수파베이스 데이터베이스 설정
-- 수파베이스 > SQL Editor > New query 에 이 파일 전체를 붙여 넣고 Run 을 누르면 됩니다.
-- 선생님 계정은 Authentication > Users > Add user 로 하나만 만듭니다 (가입 허용은 끄기).

create extension if not exists pgcrypto;

create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  grade text default '',
  mode text default '1:1',
  book text default '',
  pin text not null,              -- 학생 비밀번호 (숫자 4자리)
  parent_pin text not null,       -- 학부모 비밀번호
  next_class text default '',
  memo text default '',
  created_at timestamptz default now()
);
create unique index if not exists students_name_key on students (replace(name, ' ', ''));

create table if not exists uploads (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references students(id) on delete cascade,
  image_data text,                -- 찍은 교재 사진 (작게 줄여 저장)
  book text, page text, labels text, unit text,
  created_at timestamptz default now()
);

create table if not exists problems (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references students(id) on delete cascade,
  upload_id uuid references uploads(id) on delete set null,
  book text, page text, label text, unit text,
  text text not null,
  choices jsonb,                  -- 객관식 보기 (없으면 주관식)
  answer text,
  explanation text,
  source text default 'similar',
  difficulty text default 'same',
  created_at timestamptz default now()
);

create table if not exists worksheets (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references students(id) on delete cascade,
  title text not null,
  note text default '',
  problem_ids uuid[] not null default '{}',
  created_at timestamptz default now()
);

create table if not exists attempts (
  id uuid primary key default gen_random_uuid(),
  worksheet_id uuid references worksheets(id) on delete cascade,
  problem_id uuid references problems(id) on delete cascade,
  student_id uuid references students(id) on delete cascade,
  answer text,
  correct boolean,
  scratch text,                   -- 연습장 필기 그림
  at timestamptz default now()
);

create table if not exists lessons (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references students(id) on delete cascade,
  date date not null,
  attended boolean default true,
  note text default ''
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references students(id) on delete cascade,
  month text not null,            -- 'YYYY-MM'
  progress text default '',       -- 이번 달 학습 내용 (선생님이 씀)
  strengths text default '',      -- 잘하고 있는 점
  improve text default '',        -- 함께 보완할 점
  comment text default '',
  plan text default '',
  published_at timestamptz,
  unique (student_id, month)
);

create table if not exists sessions (
  token text primary key,
  student_id uuid references students(id) on delete cascade,
  role text not null check (role in ('student','parent')),
  created_at timestamptz default now()
);

-- 선생님(로그인한 계정)만 표를 직접 읽고 씁니다. 학생·학부모는 아래 함수로만 들어옵니다.
do $$
declare t text;
begin
  foreach t in array array['students','uploads','problems','worksheets','attempts','lessons','reports','sessions'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists teacher_all on %I', t);
    if t <> 'sessions' then
      execute format('create policy teacher_all on %I for all to authenticated using (true) with check (true)', t);
    end if;
  end loop;
end $$;

-- 학생·학부모 로그인: 이름 + 비밀번호가 맞으면 열쇠(토큰)를 줍니다. 90일 동안 안 쓰면 만료, 쓸 때마다 연장.
create or replace function pm_login(p_role text, p_name text, p_pin text)
returns json language plpgsql security definer set search_path = public, extensions as $$
declare s students; tok text;
begin
  select * into s from students where replace(name, ' ', '') = replace(p_name, ' ', '') limit 1;
  if s.id is null then return null; end if;
  if (p_role = 'student' and s.pin <> p_pin) or (p_role = 'parent' and s.parent_pin <> p_pin) or p_role not in ('student','parent') then
    perform pg_sleep(1);  -- 비밀번호 마구 넣어 보기 막기
    return null;
  end if;
  tok := encode(gen_random_bytes(24), 'hex');
  insert into sessions(token, student_id, role) values (tok, s.id, p_role);
  delete from sessions where created_at < now() - interval '90 days';
  return json_build_object('token', tok, 'student_id', s.id);
end $$;

create or replace function pm_session(p_token text)
returns sessions language plpgsql security definer set search_path = public as $$
declare se sessions;
begin
  update sessions set created_at = now()
   where token = p_token and created_at > now() - interval '90 days'
  returning * into se;
  return se;
end $$;

-- 학생·학부모가 볼 자료 한 묶음
create or replace function pm_bundle(p_token text)
returns json language plpgsql security definer set search_path = public as $$
declare se sessions; pids uuid[];
begin
  se := pm_session(p_token);
  if se.token is null then raise exception '다시 로그인해 주세요'; end if;
  select coalesce(array_agg(distinct x), '{}') into pids from worksheets w, unnest(w.problem_ids) x where w.student_id = se.student_id;
  return json_build_object(
    'student', (select json_build_object('id', id, 'name', name, 'grade', grade, 'mode', mode, 'book', book, 'next_class', next_class) from students where id = se.student_id),
    'worksheets', (select coalesce(json_agg(w), '[]') from worksheets w where w.student_id = se.student_id),
    'problems', (select coalesce(json_agg(json_build_object('id', p.id, 'book', p.book, 'page', p.page, 'label', p.label, 'unit', p.unit, 'text', p.text, 'choices', p.choices, 'difficulty', p.difficulty,
                    'answer', case when exists (select 1 from attempts a where a.problem_id = p.id and a.student_id = se.student_id) then p.answer end,
                    'explanation', case when exists (select 1 from attempts a where a.problem_id = p.id and a.student_id = se.student_id) then p.explanation end)), '[]')
                 from problems p where p.id = any(pids)),
    'attempts', (select coalesce(json_agg(a), '[]') from attempts a where a.student_id = se.student_id),
    'lessons', (select coalesce(json_agg(l), '[]') from lessons l where l.student_id = se.student_id),
    'reports', (select coalesce(json_agg(r), '[]') from reports r where r.student_id = se.student_id and (r.published_at is not null))
  );
end $$;

-- 답 제출: 채점은 서버에서 합니다 (정답이 학생 화면에 먼저 가지 않게).
create or replace function pm_submit(p_token text, p_worksheet uuid, p_problem uuid, p_answer text, p_scratch text)
returns json language plpgsql security definer set search_path = public as $$
declare se sessions; p problems; ok boolean; a attempts;
  n text; m text;
begin
  se := pm_session(p_token);
  if se.token is null or se.role <> 'student' then raise exception '다시 로그인해 주세요'; end if;
  if not exists (select 1 from worksheets where id = p_worksheet and student_id = se.student_id and p_problem = any(problem_ids)) then raise exception '이 학습지 문제가 아닙니다'; end if;
  select * into p from problems where id = p_problem;
  n := lower(regexp_replace(regexp_replace(coalesce(p.answer, ''), '\s', '', 'g'), 'cm|㎝|개|도|°', '', 'g'));
  m := lower(regexp_replace(regexp_replace(coalesce(p_answer, ''), '\s', '', 'g'), 'cm|㎝|개|도|°', '', 'g'));
  ok := n <> '' and n = m;
  insert into attempts(worksheet_id, problem_id, student_id, answer, correct, scratch)
    values (p_worksheet, p_problem, se.student_id, p_answer, ok, left(coalesce(p_scratch, ''), 600000)) returning * into a;
  return json_build_object('id', a.id, 'worksheet_id', a.worksheet_id, 'problem_id', a.problem_id, 'student_id', a.student_id, 'answer', a.answer, 'correct', a.correct, 'at', a.at,
                           'scratch', '', 'right_answer', p.answer, 'explanation', p.explanation);
end $$;

-- 표 사용 권한: 선생님(로그인 계정)만. 학생·학부모(anon)는 함수로만.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on students, uploads, problems, worksheets, attempts, lessons, reports to authenticated;
revoke all on students, uploads, problems, worksheets, attempts, lessons, reports, sessions from anon;
revoke all on sessions from authenticated;

revoke all on function pm_session(text) from public, anon, authenticated;
grant execute on function pm_login(text, text, text), pm_bundle(text), pm_submit(text, uuid, uuid, text, text) to anon, authenticated;

-- 매달 1일에 지난달 보고서를 자동으로 학부모에게 공개합니다 (선생님이 미리 보내지 않은 것만).
-- 매달 1일: 선생님이 써서 저장해 둔 지난달 보고서만 공개합니다 (빈 보고서는 공개하지 않음).
create or replace function pm_publish_last_month() returns void language sql security definer set search_path = public as $$
  update reports set published_at = now()
   where month = to_char(now() - interval '1 month', 'YYYY-MM') and published_at is null
     and (coalesce(progress,'') <> '' or coalesce(strengths,'') <> '' or coalesce(improve,'') <> '' or coalesce(comment,'') <> '' or coalesce(plan,'') <> '');
$$;
revoke all on function pm_publish_last_month() from public, anon, authenticated;
-- 아래 두 줄은 Database > Extensions 에서 pg_cron 을 켠 뒤 실행하세요 (매달 1일 오전 9시, 한국 시간).
-- create extension if not exists pg_cron;
-- select cron.schedule('pm-monthly-report', '0 0 1 * *', 'select pm_publish_last_month()');
