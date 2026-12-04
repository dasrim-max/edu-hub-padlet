-- 모아보드: 쌤허브 학생 가명 방식(포털 docs/학생-가명-설계.md, 변경 기록 2026-12-04)
-- 학생 글·댓글은 학생 id(student_id)로만 기록하고 글쓴이 이름(author_name)은 비워 둔다. 실명은 서버에 두지 않는다.
-- 보여 줄 때: 학생 화면은 번호·별명("7번 · 파란고래", 자기 글 "★ 나"), 교사 화면은 교사 컴퓨터의 실명 표(nameOf).
-- "더하기만": 지금 사이트(학생 이름을 넣는 예전 학생 함수)도 그대로 동작한다. 학생 글에 이름을 못 넣게 막는 것은
-- 포털 가명 방식을 main 에 합칠 때 supabase/pending/moaboard_author_student_null.sql 로 한다.

alter table public.moaboard_posts alter column author_name drop not null;
alter table public.moaboard_posts drop constraint if exists moaboard_posts_author_name_check;
alter table public.moaboard_posts add constraint moaboard_posts_author_name_check
  check (author_name is null or char_length(btrim(author_name)) between 1 and 50);

alter table public.moaboard_comments alter column author_name drop not null;
alter table public.moaboard_comments drop constraint if exists moaboard_comments_author_name_check;
alter table public.moaboard_comments add constraint moaboard_comments_author_name_check
  check (author_name is null or char_length(btrim(author_name)) between 1 and 50);

-- 이미 저장된 학생 글·댓글의 이름 지우기(2026-12-04 개발 DB 에는 0건)
update public.moaboard_posts set author_name = null where not by_teacher and author_name is not null;
update public.moaboard_comments set author_name = null where not by_teacher and author_name is not null;
