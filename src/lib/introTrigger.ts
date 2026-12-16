export const PLAY_INTRO_FLAG = "zrobo:play_intro";
export const SESSION_INTRO_SEEN = "zrobo:intro_played_session";

export function triggerZRoboIntroAfterAuth() {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(PLAY_INTRO_FLAG, "1");
    sessionStorage.removeItem(SESSION_INTRO_SEEN);
    window.dispatchEvent(new Event("zrobo:play_intro"));
  } catch {
    // ignore storage errors
  }
}
