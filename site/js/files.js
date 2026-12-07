// 모아보드 교사 화면의 파일: 올리기·보기·지우기. 모두 쌤허브 공통 파일 모듈(/shared/files.js)을 거쳐요.
//   경로 moaboard/<교사>/<보드>/<학생 또는 t>/<id>.<확장자>. 저장소(Supabase·R2)는 공통 모듈이 맡아요(이 파일은 저장소를 몰라요).
import { uploadAsTeacher, fileUrls, removeMyFiles } from "/shared/files.js";
import { SLUG } from "./common.js";

/** 공통 파일 모듈 경로인지(첫 칸이 moaboard) */
export const isHubPath = (p) => typeof p === "string" && p.startsWith(`${SLUG}/`);

/** 배경 사진은 크게 보여 주니 긴 쪽 1920px, 글 사진은 공통 기본값(1600px) */
export const BG_SHRINK = { max: 1920 };

export function createFiles(hub) {
  return {
    /** 올리기: { path, name, size, kind, url(이 기기의 미리보기) } */
    async upload(file, { boardId, kind, shrink } = {}) {
      const up = await uploadAsTeacher(hub, { appSlug: SLUG, contentId: boardId, file, kind, shrink });
      return { ...up, url: up.previewUrl };
    },

    /** 보기 주소(1시간). 경로 → 주소 함수를 돌려줘요. 못 받은 경로는 null */
    async urls(paths) {
      const list = [...new Set((paths || []).filter(isHubPath))];
      const out = new Map();
      if (list.length) {
        try { for (const [p, u] of await fileUrls(hub, list)) out.set(p, u); }
        catch (e) { console.error("moaboard files:", e); }   // 사진만 안 보이고 보드는 그대로 보이게
      }
      return (p) => (p ? out.get(p) ?? null : null);
    },

    /** 보드를 지울 때: 이 보드로 올라간 공통 모듈 파일을 모두(글에 붙이지 않고 남은 것까지) 지워요 */
    async removeBoard(boardId) {
      const { data, error } = await hub.sb.from("hub_files").select("path").eq("app_slug", SLUG).eq("content_id", boardId).limit(5000);
      if (error) throw error;
      await this.remove((data ?? []).map((r) => r.path));
    },

    /** 지우기(글·배경·보드를 지울 때). 200개씩 */
    async remove(paths) {
      const list = [...new Set((paths || []).filter(isHubPath))];
      for (let i = 0; i < list.length; i += 200) await removeMyFiles(hub, list.slice(i, i + 200));
    },
  };
}
