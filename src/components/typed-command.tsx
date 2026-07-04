"use client";

import { useEffect, useState } from "react";

/** Types the hero curl command once on load, then keeps a blinking cursor. */
export function TypedCommand({ command }: { command: string }) {
  const [shown, setShown] = useState(0);
  const done = shown >= command.length;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(command.length);
      return;
    }
    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      setShown(i);
      if (i >= command.length) clearInterval(timer);
    }, 28);
    return () => clearInterval(timer);
  }, [command]);

  return (
    <p className="font-mono text-sm text-accent sm:text-base">
      <span className="text-ash">$ </span>
      <span className={done ? "" : "cursor"}>{command.slice(0, shown)}</span>
      {done && <span className="cursor" />}
    </p>
  );
}
