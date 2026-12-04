-- 포털 학생 가명 방식을 main 에 합치는 날 migrations/ 로 옮겨 적용(선생님 확인 뒤).
-- 학생 글·댓글에는 이름을 저장할 수 없게 한다(선생님 글은 "선생님").
update public.moaboard_posts set author_name = null where not by_teacher and author_name is not null;
update public.moaboard_comments set author_name = null where not by_teacher and author_name is not null;
alter table public.moaboard_posts add constraint moaboard_posts_student_no_name check (by_teacher or author_name is null);
alter table public.moaboard_comments add constraint moaboard_comments_student_no_name check (by_teacher or author_name is null);
