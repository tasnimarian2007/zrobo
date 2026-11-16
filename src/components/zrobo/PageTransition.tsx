import { useRouterState } from "@tanstack/react-router";
import { useRef, useEffect, type ReactNode } from "react";

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const ref = useRef<HTMLDivElement>(null);
  const prevPath = useRef(pathname);

  useEffect(() => {
    if (prevPath.current !== pathname && ref.current) {
      ref.current.classList.remove("page-enter");
      // Force quick micro-reflow to restart subtle entrance animation
      void ref.current.offsetWidth;
      ref.current.classList.add("page-enter");
      prevPath.current = pathname;
    }
  }, [pathname]);

  return (
    <div ref={ref} className="page-enter w-full">
      {children}
    </div>
  );
}

