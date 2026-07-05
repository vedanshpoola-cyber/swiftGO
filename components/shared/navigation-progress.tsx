"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export function NavigationProgress() {
  const pathname = usePathname();
  const [visible, setVisible]   = useState(false);
  const [width, setWidth]       = useState(0);
  const prevPath                = useRef(pathname);
  const timerRef                = useRef<ReturnType<typeof setTimeout> | null>(null);
  const completeRef             = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (prevPath.current === pathname) return;
    prevPath.current = pathname;

    /* clear any pending timers */
    if (timerRef.current)   clearTimeout(timerRef.current);
    if (completeRef.current) clearTimeout(completeRef.current);

    /* start the bar */
    setVisible(true);
    setWidth(15);

    timerRef.current = setTimeout(() => setWidth(72), 60);

    completeRef.current = setTimeout(() => {
      setWidth(100);
      setTimeout(() => {
        setVisible(false);
        setWidth(0);
      }, 300);
    }, 400);

    return () => {
      if (timerRef.current)   clearTimeout(timerRef.current);
      if (completeRef.current) clearTimeout(completeRef.current);
    };
  }, [pathname]);

  if (!visible) return null;

  return (
    <div
      className="absolute top-0 left-0 z-[100] h-[2px] rounded-r-full bg-[linear-gradient(90deg,#afa5ff,#7067d9)] shadow-[0_0_8px_rgba(175,165,255,0.8)] transition-[width] duration-300 ease-out"
      style={{ width: `${width}%` }}
    />
  );
}
