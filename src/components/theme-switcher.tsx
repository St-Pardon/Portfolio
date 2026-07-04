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
type ChoiceId = ThemeId | "system";

/** `system` follows the OS scheme: dark → amber, light → paper. */
export const SYSTEM_CHOICE = {
  id: "system" as const,
  desc: "follows os · amber / paper",
  // split swatches: amber half over paper half
  sw: THEMES[0].sw.map(
    (dark, i) => `linear-gradient(135deg, ${dark} 50%, ${THEMES[2].sw[i]} 50%)`,
  ),
};

const CHOICES = [...THEMES, SYSTEM_CHOICE];

function systemResolution(): ThemeId {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "amber"
    : "paper";
}

/** Resolved theme — what the page is actually painted with. */
function currentTheme(): ThemeId {
  const t = document.documentElement.getAttribute("data-theme");
  return THEMES.some((x) => x.id === t) ? (t as ThemeId) : "amber";
}

/** The user's pick — a named theme or `system` (set pre-paint). */
function currentChoice(): ChoiceId {
  const c = document.documentElement.getAttribute("data-theme-choice");
  return c === "system" ? "system" : currentTheme();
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
  const [choice, setChoice] = useState<ChoiceId>("amber");
  const [resolved, setResolved] = useState<ThemeId>("amber");
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState<string | null>(null);
  const [clock, setClock] = useState("--:--");
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  // adopt whatever the pre-paint script restored
  useEffect(() => {
    setChoice(currentChoice());
    setResolved(currentTheme());
  }, []);

  const apply = useCallback((id: ChoiceId) => {
    const next = id === "system" ? systemResolution() : id;
    document.documentElement.setAttribute("data-theme", next);
    document.documentElement.setAttribute("data-theme-choice", id);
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
    setChoice(id);
    setResolved(next);
  }, []);

  // in system mode, follow live OS scheme changes while the page is open
  useEffect(() => {
    if (choice !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const next = mq.matches ? "amber" : "paper";
      document.documentElement.setAttribute("data-theme", next);
      if (!prefersReducedMotion()) {
        document.body.classList.remove("blip");
        void document.body.offsetWidth;
        document.body.classList.add("blip");
      }
      setResolved(next);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [choice]);

  /** Types `theme set <id>` into the status line, then applies. */
  const choose = useCallback(
    (id: ChoiceId) => {
      setOpen(false);
      if (id === currentChoice() || busy.current) return;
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
        const idx = CHOICES.findIndex((t) => t.id === currentChoice());
        choose(CHOICES[(idx + 1) % CHOICES.length].id);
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

  const isSystem = choice === "system";
  const activeSw = isSystem
    ? SYSTEM_CHOICE.sw
    : (THEMES.find((t) => t.id === choice) ?? THEMES[0]).sw;
  const label = isSystem ? `system(${resolved})` : choice;

  return (
    <div ref={rootRef}>
      <div className={`statusline${typed !== null ? " typing" : ""}`}>
        <span className="seg session">st—pardon</span>
        {/* /_not-found is prerendered with its internal pathname; the real
            URL differs on the client, so suppress the text mismatch or React
            discards the hydration (wiping the pre-paint theme attributes). */}
        <span className="seg path" suppressHydrationWarning>
          {pathname}
        </span>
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
            <Swatch colors={activeSw} />
          </span>
          theme: <span className="name">{label}</span>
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
          {CHOICES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="menuitemradio"
              aria-checked={t.id === choice}
              onClick={() => choose(t.id)}
            >
              <span className="mark">{t.id === choice ? "●" : ""}</span>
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
