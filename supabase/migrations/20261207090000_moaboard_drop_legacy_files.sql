-- 모아보드 공통 파일 모듈 옮기기 7단계(마무리): 예전 저장소(moaboard-files) 정리.
-- 2026-12-07 확인: moaboard-files 에 파일 0개, 예전 경로를 쓰는 글·배경 0개 → 옮길 것 없이 정리만 한다.
-- 이제 글·배경 파일 경로는 공통 파일 모듈 형식만 받는다: moaboard/<보드 주인 교사>/<보드>/<학생 id 또는 t>/<uuid>.<확장자>

create or replace function public.moaboard_path_ok(p text, teacher uuid, board uuid, owner text) returns boolean
  language sql immutable set search_path = '' as $$
  select p is null or (
    char_length(p) <= 300
    and split_part(p, '/', 1) = 'moaboard' and split_part(p, '/', 2) = teacher::text and split_part(p, '/', 3) = board::text
    and split_part(p, '/', 4) in ('t', coalesce(owner, split_part(p, '/', 4))) and split_part(p, '/', 6) = '')
$$;

-- 예전 버킷의 교사용 Storage 규칙(이제 아무도 쓰지 않음)
drop policy if exists moaboard_files_teacher_insert on storage.objects;
drop policy if exists moaboard_files_teacher_read on storage.objects;
drop policy if exists moaboard_files_teacher_delete on storage.objects;
-- 빈 버킷 moaboard-files 는 Supabase 대시보드(Storage)에서 지운다(SQL 로 storage 표를 직접 지우는 것은 막혀 있음)
