import { useState } from "react";
import { AnimatePresence } from "motion/react";
import LocationSearch from "./LocationSearch.jsx";
import DatePanel from "./DatePanel.jsx";
import { categories } from "../data.js";

function NavLink({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`relative px-1 py-1 text-[15px] font-bold transition-colors ${active ? "text-ink" : "text-ink-3 hover:text-ink-2"}`}
    >
      {children}
      {active && <span className="accent-grad absolute -bottom-1 left-0 h-[3px] w-full rounded-lg" />}
    </button>
  );
}

// The website's top bar: brand + page nav + theme/account on the first row, and
// a filter bar (location search, date picker, category chips) on the second.
export default function Header({
  tab, setTab, center, dateRange, setDateRange, cat, setCat,
  onSearchPlace, onShowArtist, onOpenEvent, theme, onToggleTheme, user, onAccount,
  resultCount, loading,
}) {
  const [panel, setPanel] = useState(null); // 'loc' | 'dates' | null
  const toggle = (p) => setPanel((cur) => (cur === p ? null : p));

  return (
    <header className="glass sticky top-0 z-[800] border-b border-line">
      {/* row 1 — brand, nav, account */}
      <div className="mx-auto flex h-16 max-w-[1500px] items-center gap-6 px-5">
        <button onClick={() => setTab("explore")} className="flex items-center gap-2.5">
          <span className="accent-grad glow grid h-9 w-9 place-items-center rounded-xl text-base font-extrabold text-white">S</span>
          <span className="font-display hidden text-[19px] font-bold tracking-tight text-ink sm:block">Spotlight</span>
        </button>

        <nav className="flex items-center gap-5">
          <NavLink active={tab === "explore"} onClick={() => setTab("explore")}>Explore</NavLink>
          <NavLink active={tab === "saved"} onClick={() => setTab("saved")}>Favorites</NavLink>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={onToggleTheme}
            aria-label="Toggle light/dark theme"
            className="card grid h-10 w-10 place-items-center rounded-lg text-ink"
          >
            {theme === "dark" ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.9" />
                <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
              </svg>
            )}
          </button>
          <button
            onClick={onAccount}
            className="card flex items-center gap-2 rounded-lg py-1.5 pl-1.5 pr-3.5 text-[14px] font-bold text-ink"
          >
            {user ? (
              <>
                <span className="accent-grad grid h-7 w-7 place-items-center rounded-lg text-[12px] font-extrabold text-white">
                  {(user.name || user.email || "?").trim().slice(0, 1).toUpperCase()}
                </span>
                <span className="hidden max-w-[120px] truncate sm:block">{user.name || "Account"}</span>
              </>
            ) : (
              <>
                <span className="accent-grad grid h-7 w-7 place-items-center rounded-lg text-white">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2" />
                    <path d="M4 21a8 8 0 0 1 16 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </span>
                <span className="hidden sm:block">Sign in</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* row 2 — filter bar (only on Explore) */}
      {tab === "explore" && (
        <div className="mx-auto max-w-[1500px] px-5 pb-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* location */}
            <div className="relative">
              <button
                onClick={() => toggle("loc")}
                className={`flex items-center gap-2.5 rounded-lg border px-4 py-2.5 text-left ${panel === "loc" ? "border-transparent ring-2 ring-rausch/40" : "border-line"} card`}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="shrink-0 text-ink">
                  <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2.2" />
                  <path d="m20 20-3-3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
                <span className="leading-tight">
                  <span className="block max-w-[200px] truncate text-[14px] font-bold text-ink">{center.label}</span>
                  <span className="block text-[11px] text-ink-3">
                    {dateRange.label} · {loading ? "searching…" : `${resultCount} events`}
                  </span>
                </span>
              </button>
              <AnimatePresence>
                {panel === "loc" && (
                  <LocationSearch
                    key="loc"
                    center={center}
                    onOpenEvent={onOpenEvent}
                    onShowArtist={onShowArtist}
                    onPick={onSearchPlace}
                    onClose={() => setPanel(null)}
                    className="absolute left-0 top-full z-[850] mt-2 w-[360px] max-w-[90vw]"
                  />
                )}
              </AnimatePresence>
            </div>

            {/* date */}
            <div className="relative">
              <button
                onClick={() => toggle("dates")}
                className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-[14px] font-bold text-ink ${panel === "dates" ? "border-transparent ring-2 ring-rausch/40" : "border-line"} card`}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="4.5" width="18" height="16" rx="2.5" stroke="currentColor" strokeWidth="2" />
                  <path d="M3 9h18M8 2.5v4M16 2.5v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                {dateRange.label}
              </button>
              <AnimatePresence>
                {panel === "dates" && (
                  <DatePanel
                    key="dates"
                    dateRange={dateRange}
                    setDateRange={setDateRange}
                    onClose={() => setPanel(null)}
                    className="absolute left-0 top-full z-[850] mt-2 w-[320px] max-w-[90vw]"
                  />
                )}
              </AnimatePresence>
            </div>

            <div className="mx-1 hidden h-7 w-px bg-line sm:block" />

            {/* category chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {categories.map((c) => {
                const active = cat === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => setCat(c.id)}
                    className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px] font-semibold transition ${
                      active ? "accent-grad text-white" : "card text-ink-2 hover:text-ink"
                    }`}
                  >
                    <span>{c.icon}</span>
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* click-away backdrop for the dropdowns */}
      {panel && <div className="fixed inset-0 z-[840]" onClick={() => setPanel(null)} />}
    </header>
  );
}
