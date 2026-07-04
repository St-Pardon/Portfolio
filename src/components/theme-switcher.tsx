"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

export const THEME_STORAGE_KEY = "st-pardon-theme";

export const THEMES = [
  {
    id: "amber",
    desc: "warm phosphor · default",
    sw: ["#16120c", "#ffb454", "#f3ead7"],
  },
  {
    id: "green",
    desc: "classic P1 crt",
    sw: ["#0a0f0a", "#6ce87f", "#e2eedb"],
  },
  {
    id: "paper",
    desc: "daylight printout",
    sw: ["#f3eedd", "#b04a24", "#2a2317"],
  },
  {
    id: "glacier",
    desc: "cold cyan crt",
    sw: ["#0a1014", "#79deea", "#e3edee"],
  },
] as const;

type ThemeId = (typeof THEMES)[number]["id"];

function currentTheme(): ThemeId {
  const t = document.documentElement.getAttribute("data-theme");
  return THEMES.some((x) => x.id === t) ? (t as ThemeId) : "amber";
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function Swatch({ colors }: { colors: readonly string[] }) {
  return (
    <>
      {colors.map((c) => (
        <i key={c} style={{ background: c }} />
      ))}
    </>
  );
}

/**
 * tmux-style status line pinned to the bottom of every route.
 * Clicking the theme segment (or pressing T to cycle) opens the
 * `$ theme --list` menu; picking a phosphor "types" the command
 * into the status line, then applies with a CRT blip. The choice
 * persists to localStorage and is restored pre-paint by the
 * inline script in the root layout.
 */
export function ThemeSwitcher() {
  const pathname = usePathname();
  const [theme, setTheme] = useState<ThemeId>("amber");
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState<string | null>(null);
  const [clock, setClock] = useState("--:--");
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  // adopt whatever the pre-paint script restored
  useEffect(() => setTheme(currentTheme()), []);

  const apply = useCallback((id: ThemeId) => {
    document.documentElement.setAttribute("data-theme", id);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, id);
    } catch {
      /* private mode — theme still applies for this visit */
    }
    if (!prefersReducedMotion()) {
      document.body.classList.remove("blip");
      void document.body.offsetWidth;
      document.body.classList.add("blip");
    }
    setTheme(id);
  }, []);

  /** Types `theme set <id>` into the status line, then applies. */
  const choose = useCallback(
    (id: ThemeId) => {
      setOpen(false);
      if (id === currentTheme() || busy.current) return;
      if (prefersReducedMotion()) {
        apply(id);
        return;
      }
      busy.current = true;
      const cmd = `theme set ${id}`;
      let i = 0;
      setTyped("");
      const tick = setInterval(() => {
        i += 1;
        setTyped(cmd.slice(0, i));
        if (i >= cmd.length) {
          clearInterval(tick);
          setTimeout(() => {
            apply(id);
            setTimeout(() => {
              setTyped(null);
              busy.current = false;
            }, 350);
          }, 220);
        }
      }, 34);
    },
    [apply],
  );

  // keyboard: T cycles, Escape closes the menu
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (
        (e.key === "t" || e.key === "T") &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey
      ) {
        const el = document.activeElement;
        if (el && /input|textarea|select/i.test(el.tagName)) return;
        const idx = THEMES.findIndex((t) => t.id === currentTheme());
        choose(THEMES[(idx + 1) % THEMES.length].id);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [choose]);

  // click outside closes; first item takes focus on open
  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector("button")?.focus();
    const onClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [open]);

  // status-line clock
  useEffect(() => {
    const tickClock = () => {
      const d = new Date();
      setClock(
        `${String(d.getHours()).padStart(2, "0")}:${String(
          d.getMinutes(),
        ).padStart(2, "0")}`,
      );
    };
    tickClock();
    const t = setInterval(tickClock, 30_000);
    return () => clearInterval(t);
  }, []);

  // ↑↓ move between menu items
  const onMenuKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>(
        "button[role='menuitemradio']",
      ) ?? [],
    );
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    const next =
      e.key === "ArrowDown"
        ? items[(at + 1) % items.length]
        : items[(at - 1 + items.length) % items.length];
    next?.focus();
  };

  const active = THEMES.find((t) => t.id === theme) ?? THEMES[0];

  return (
    <div ref={rootRef}>
      <div className={`statusline${typed !== null ? " typing" : ""}`}>
        <span className="seg session">st—pardon</span>
        <span className="seg path">{pathname}</span>
        <span className="grow" />
        <span className="divider" />
        <button
          type="button"
          className="seg theme-seg"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="swatch" aria-hidden>
            <Swatch colors={active.sw} />
          </span>
          theme: <span className="name">{active.id}</span>
          <span className="tkey">[t]</span>
        </button>
        <span className="divider" />
        <span className="seg clock" suppressHydrationWarning>
          {clock}
        </span>

        {/* typed-command takeover */}
        <span className="typeline" aria-hidden>
          <span className="ps1">$</span>
          <span>{typed}</span>
          <span className="caret" />
        </span>
      </div>

      <div
        className={`theme-menu${open ? " open" : ""}`}
        role="menu"
        aria-label="Theme"
        ref={menuRef}
        onKeyDown={onMenuKeyDown}
      >
        <div className="mhead">
          <span className="ps1">$</span> theme --list
        </div>
        <div>
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="menuitemradio"
              aria-checked={t.id === theme}
              onClick={() => choose(t.id)}
            >
              <span className="mark">{t.id === theme ? "●" : ""}</span>
              <span className="sw" aria-hidden>
                <Swatch colors={t.sw} />
              </span>
              <span className="tname">{t.id}</span>
              <span className="tdesc">{t.desc}</span>
            </button>
          ))}
        </div>
        <div className="mfoot">
          <span>↑↓ pick · enter apply</span>
          <span>t cycles · esc closes</span>
        </div>
      </div>
    </div>
  );
}
