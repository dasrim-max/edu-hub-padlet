-- 학생 가명 방식(포털 main 반영, 2026-12-05 적용): 학생 글·댓글에는 이름을 저장할 수 없게 한다(선생님 글은 "선생님").
-- 학생은 student_id 로만 기록하고, 보여 줄 때 학생 화면 labelFor·교사 화면 nameOf.
update public.moaboard_posts set author_name = null where not by_teacher and author_name is not null;
update public.moaboard_comments set author_name = null where not by_teacher and author_name is not null;
alter table public.moaboard_posts add constraint moaboard_posts_student_no_name check (by_teacher or author_name is null);
alter table public.moaboard_comments add constraint moaboard_comments_student_no_name check (by_teacher or author_name is null);
