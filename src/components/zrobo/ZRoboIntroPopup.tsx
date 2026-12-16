import { useEffect, useState } from "react";
import { PLAY_INTRO_FLAG, SESSION_INTRO_SEEN } from "@/lib/introTrigger";

export function ZRoboIntroPopup() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const evaluate = (isInitialMount = false) => {
      const path = window.location.pathname;
      if (path.startsWith("/auth")) {
        setVisible(false);
        return;
      }

      const explicitTrigger = sessionStorage.getItem(PLAY_INTRO_FLAG) === "1";
      const isHomeReload = isInitialMount && path === "/";

      if (explicitTrigger || isHomeReload) {
        sessionStorage.removeItem(PLAY_INTRO_FLAG);
        sessionStorage.setItem(SESSION_INTRO_SEEN, "1");
        setVisible(true);
      }
    };

    evaluate(true);

    const onTrigger = () => evaluate(false);
    const onMessage = (e: MessageEvent) => {
      if (e.data === "zrobo:intro:done") {
        setVisible(false);
      }
    };

    window.addEventListener("zrobo:play_intro", onTrigger);
    window.addEventListener("message", onMessage);

    return () => {
      window.removeEventListener("zrobo:play_intro", onTrigger);
      window.removeEventListener("message", onMessage);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[2147483000] bg-[#030610]"
      role="dialog"
      aria-label="ZRobo OS Intro"
    >
      <iframe
        src="/zrobo-intro.html"
        title="ZRobo OS Boot Intro"
        className="h-full w-full border-0"
      />
    </div>
  );
}
