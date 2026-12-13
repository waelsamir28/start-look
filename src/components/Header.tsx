import { useEffect, useState } from "react";
import { useApp, type ThemeMode } from "../store";
import { cn } from "../utils/cn";
import { AppLogo, Icon, WindowsLogo } from "./icons";

const themeCycle: ThemeMode[] = ["dark", "light", "system"];

export default function Header() {
  const { settings, update, tr, lang } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("overview");
  const [progress, setProgress] = useState(0);

  const links = [
    { href: "#overview", label: tr("نظرة عامة", "Overview"), id: "overview" },
    { href: "#demo", label: tr("النافذة العائمة", "Floating window"), id: "demo" },
    { href: "#features", label: tr("المزايا", "Features"), id: "features" },
    { href: "#formats", label: tr("الصيغ", "Formats"), id: "formats" },
    { href: "#settings", label: tr("الإعدادات", "Settings"), id: "settings" },
  ];

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0);
      let current = "overview";
      for (const link of links) {
        const el = document.getElementById(link.id);
        if (el && el.getBoundingClientRect().top <= 180) current = link.id;
      }
      const dl = document.getElementById("download");
      if (dl && dl.getBoundingClientRect().top <= 180) current = "download";
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  const cycleTheme = () => {
    const next = themeCycle[(themeCycle.indexOf(settings.themeMode) + 1) % themeCycle.length];
    update({ themeMode: next });
  };

  const themeLabel =
    settings.themeMode === "dark" ? tr("ليلي", "Dark") : settings.themeMode === "light" ? tr("نهاري", "Light") : tr("تلقائي", "System");

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled ? "border-b border-line bg-[var(--glass)] shadow-[0_10px_30px_-20px_rgba(0,0,0,.6)] backdrop-blur-2xl" : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <a href="#overview" className="flex flex-none items-center gap-2.5" aria-label="START LOOK">
          <AppLogo size={34} />
          <span className="flex flex-col leading-none">
            <span className="flex items-baseline gap-1">
              <span className="text-[15px] font-extrabold tracking-tight text-ink">FAST</span>
              <span className="text-[15px] font-extrabold tracking-tight text-accent-text">LOOK</span>
            </span>
            <span className="mt-1 text-[8.5px] font-medium tracking-wide text-faint">
              {tr("معاينة عائمة لويندوز", "Floating preview for Windows")}
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-0.5 rounded-full border border-line bg-[var(--glass-2)] px-1.5 py-1 backdrop-blur-xl lg:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={cn(
                "relative rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors",
                active === link.id ? "bg-elevated text-ink" : "text-muted hover:text-ink",
              )}
            >
              {link.label}
              {active === link.id && <span className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent" />}
            </a>
          ))}
        </nav>

        <div className="flex flex-none items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => update({ lang: lang === "ar" ? "en" : "ar" })}
            aria-label={tr("التبديل إلى الإنجليزية", "Switch to Arabic")}
            className="hidden h-9 items-center gap-1 rounded-lg border border-line bg-[var(--glass-2)] px-2.5 text-[11px] font-bold text-muted transition hover:text-ink sm:flex"
          >
            <Icon name="globe" size={13} />
            {lang === "ar" ? "EN" : "عربي"}
          </button>
          <button
            type="button"
            onClick={cycleTheme}
            title={themeLabel}
            aria-label={`${tr("المظهر", "Theme")}: ${themeLabel}`}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-line bg-[var(--glass-2)] px-2.5 text-[11px] font-semibold text-muted transition hover:text-ink"
          >
            <Icon name={settings.themeMode === "system" ? "monitor" : settings.themeMode === "light" ? "sun" : "moon"} size={14} />
            <span className="hidden xl:inline">{themeLabel}</span>
          </button>
          <a href="#download" className="btn btn-secondary hidden !h-9 !rounded-lg !px-3 !text-[12px] sm:inline-flex">
            <WindowsLogo size={13} /> {tr("تحميل", "Download")}
          </a>
          <a href="#demo" className="btn btn-primary hidden !h-9 !rounded-lg !px-3.5 !text-[12px] sm:inline-flex">
            <Icon name="play" size={11} className="-scale-x-100" /> {tr("جرّب الآن", "Try it")}
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={tr("القائمة", "Menu")}
            aria-expanded={menuOpen}
            className="icon-btn h-9 w-9 rounded-lg border border-line bg-[var(--glass-2)] lg:hidden"
          >
            <Icon name={menuOpen ? "close" : "menu"} size={16} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="glass animate-rise mx-4 mb-3 rounded-xl p-2 lg:hidden">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between rounded-lg px-3 py-2.5 text-[12.5px] font-medium text-muted transition hover:bg-elevated hover:text-ink"
            >
              {link.label}
              <Icon name="chevronLeft" size={13} className="text-faint rtl:block ltr:hidden" />
              <Icon name="chevronRight" size={13} className="text-faint ltr:block rtl:hidden" />
            </a>
          ))}
          <div className="mt-1 flex gap-1.5">
            <button
              type="button"
              onClick={() => update({ lang: lang === "ar" ? "en" : "ar" })}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-line px-3 py-2.5 text-[12px] font-bold text-muted"
            >
              <Icon name="globe" size={13} /> {lang === "ar" ? "English" : "عربي"}
            </button>
            <a
              href="#download"
              onClick={() => setMenuOpen(false)}
              className="flex flex-[1.4] items-center justify-center gap-1.5 rounded-lg bg-accent-soft px-3 py-2.5 text-[12px] font-bold text-accent-text"
            >
              {tr("تحميل START LOOK", "Download START LOOK")}
              <Icon name="download" size={14} />
            </a>
          </div>
        </div>
      )}

      <span
        aria-hidden="true"
        className="absolute bottom-0 right-0 h-[2px] rounded-full bg-accent transition-[width] duration-150 ease-out"
        style={{ width: `${progress}%`, opacity: scrolled ? 1 : 0 }}
      />
    </header>
  );
}
