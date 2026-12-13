import { useEffect } from "react";
import DesktopDemo from "./components/DesktopDemo";
import Header from "./components/Header";
import Hero from "./components/Hero";
import { DownloadFaq, Features, Formats } from "./components/Sections";
import SettingsPage from "./components/SettingsPage";
import { AppProvider, useApp } from "./store";

function Shell() {
  const { settings, lang } = useApp();

  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", settings.reduceMotion);
  }, [settings.reduceMotion]);

  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -30px 0px" },
    );
    items.forEach((item) => observer.observe(item));

    const fallback = window.setTimeout(() => {
      items.forEach((item) => {
        const rect = item.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) item.classList.add("is-visible");
      });
    }, 1000);

    const onLoad = () => {
      items.forEach((item) => {
        if (item.getBoundingClientRect().top < window.innerHeight + 40) item.classList.add("is-visible");
      });
    };
    window.addEventListener("load", onLoad);
    return () => {
      window.clearTimeout(fallback);
      window.removeEventListener("load", onLoad);
      observer.disconnect();
    };
  }, [lang]);

  return (
    <div className="relative min-h-screen bg-bg text-ink">
      <Header />
      <main className="relative">
        <Hero />
        <DesktopDemo />
        <Features />
        <Formats />
        <SettingsPage />
        <DownloadFaq />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
