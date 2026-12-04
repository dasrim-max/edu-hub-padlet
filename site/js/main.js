// 모아보드 입구. 쌤허브 공통 입구(initApp)가 주소로 교사·학생을 가르고, 여기서는 화면만 고릅니다.
//   /moaboard/                         교사: 내 보드 목록   (?mode=new 이면 바로 새 보드 만들기)
//   /moaboard/?c=<보드 id>              교사: 보드
//   /moaboard/?as=student&c=<보드 id>   학생: 보드
//   /moaboard/?as=student&c=APP_ENTRY_ID  학생(수업 흐름 "앱 전체"): 보드 고르기(pickContent) → 보드
// 교사 로그인·이름표·수업 흐름 위젯은 initHub, 학생 세션·자동 로그아웃·서버 부르기(me.call)는 initStudent 가 맡아요(둘 다 initApp 안에서).
import { initApp } from "/shared/app.js";
import { pickContent } from "/shared/pick.js";
import { APP_ENTRY_ID } from "/shared/config.js";
import { isUuid } from "/shared/util.js";
import { SLUG, APP_NAME, VERSION } from "./common.js";
import { createTeacherApi } from "./api-teacher.js";
import { createStudentApi } from "./api-student.js";
import { mountList } from "./list.js";
import { mountBoard } from "./board.js";

const q = new URLSearchParams(location.search);
const root = document.getElementById("app");
const setTitle = (t) => (document.title = `${t} · ${APP_NAME}`);
const studentUrl = q.get("as") === "student";
if (studentUrl) {
  document.body.classList.add("mb-body--stu");
  document.getElementById("bar").remove();        // 학생 화면에는 쌤허브 메뉴를 넣지 않아요
}

// appHome: 이름표의 "모아보드"를 누르면 보드 목록. 앱 이름은 화면에 따로 넣지 않아요(이름표가 보여 줘요)
const app = await initApp({ appSlug: SLUG, appName: APP_NAME, appVersion: VERSION, appHome: "./", topbar: studentUrl ? undefined : "#bar" });

if (app.role === "student") {
  const me = app.me;
  const openBoard = (id) => mountBoard({ root, api: createStudentApi({ me, boardId: id }), role: "student", me, boardId: id, onTitle: setTitle });
  if (app.isEntry) {
    // 수업 흐름 "앱 전체"로 들어온 학생: 선생님 보드 중 하나를 골라요(하나뿐이면 바로 열려요)
    await pickContent({ root, title: "보드를 골라요", text: `${me.label || me.name || ""} 학생으로 들어왔어요`,
      emptyTitle: "아직 보드가 없어요", emptyText: "선생님이 보드를 만들면 여기에 보여요.",
      load: async () => (await me.call("moaboard-student", { action: "boards", content_id: APP_ENTRY_ID })).boards
        .map((b) => ({ id: b.id, title: b.title })),
      onPick: (it) => { root.classList.remove("ss-pick"); return openBoard(it.id); } });
  } else {
    await openBoard(app.contentId);
  }
} else {
  const hub = app.hub;
  const api = createTeacherApi(hub);
  // 학생 실명은 이 컴퓨터에만(쌤허브 학생 가명 방식): 실명 표를 읽어 두고 글쓴이를 nameOf 로 보여 줘요. 표가 없으면 "7번 · 파란고래"
  const roster = await import("/shared/roster.js").catch(() => null);
  await roster?.loadRoster(hub.user.id).catch(() => {});
  const nameOf = roster?.nameOf ?? null;
  const c = q.get("c");
  if (isUuid(c) && c !== APP_ENTRY_ID) {
    await mountBoard({ root, api, role: "teacher", boardId: c, nameOf, bar: hub.topbar, onTitle: setTitle,
      onInvite: (b) => hub.openInvite({ appSlug: SLUG, contentId: b.id, title: b.title }),
      onDeleted: () => location.replace("./") });
  } else {
    await mountList({ root, api, bar: hub.topbar, openNew: q.get("mode") === "new", userName: hub.profile?.display_name || "",
      onOpen: (id) => { location.href = `?c=${encodeURIComponent(id)}`; } });
  }
}
