import { useMemo, useState } from "react";
import { AnimatePresence } from "motion/react";
import { EventCard } from "../components/EventCard.jsx";
import MapPanel from "./MapPanel.jsx";
import { matchSub } from "../data.js";

// The website's main screen: a scrollable results column on the left and a live
// Mapbox map on the right. Selecting a card highlights its pin and vice-versa.
// On narrow screens the two collapse into one column with a List/Map toggle.
export default function Explore({
  events, loading, error, cat, onOpen, isSaved, onToggleSave, center,
  onSearchArea, theme, tour, onClearTour, dateRange,
}) {
  const [selected, setSelected] = useState(null);
  const [mobileView, setMobileView] = useState("list"); // 'list' | 'map' (< lg only)

  const list = useMemo(() => events.filter((e) => matchSub(e, cat)), [cat, events]);
  // the map mirrors the filtered list so pins and cards always match
  const selId = selected && list.some((e) => e.id === selected) ? selected : null;

  return (
    <div className="relative flex h-full">
      {/* ---- results column ---- */}
      <section
        className={`thin-scroll h-full w-full overflow-y-auto lg:w-[58%] xl:w-[55%] ${
          mobileView === "map" ? "hidden lg:block" : "block"
        }`}
      >
        <div className="mx-auto max-w-[920px] px-5 py-5">
          {tour && (
            <div className="card mb-4 flex items-center justify-between gap-3 rounded-xl px-4 py-3">
              <p className="text-[14px] font-semibold text-ink">
                Showing all events for this search — across every city &amp; date.
              </p>
              <button onClick={onClearTour} className="shrink-0 rounded-lg bg-bg-2 px-3.5 py-2 text-[13px] font-bold text-ink active:scale-95">
                Back to area
              </button>
            </div>
          )}

          <p className="mb-4 text-[14px] font-semibold text-ink-3">
            {loading
              ? "Finding events…"
              : `${list.length} ${list.length === 1 ? "event" : "events"} · ${tour ? "your search" : center.label} · ${tour ? "all dates" : dateRange.label}`}
          </p>

          {error ? (
            <Empty title="Couldn't load events" sub={error} />
          ) : loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[20/19] w-full rounded-xl bg-bg-3" />
                  <div className="mt-3 h-4 w-2/3 rounded bg-bg-3" />
                  <div className="mt-2 h-3 w-1/2 rounded bg-bg-3" />
                </div>
              ))}
            </div>
          ) : list.length === 0 ? (
            <Empty
              title="Nothing here"
              sub="Try another date, a different category, or pan the map and search this area."
            />
          ) : (
            <div className="grid grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-2">
              <AnimatePresence mode="popLayout">
                {list.map((e, i) => (
                  <div
                    key={e.id}
                    onMouseEnter={() => setSelected(e.id)}
                    className={`rounded-xl transition ${selId === e.id ? "ring-2 ring-rausch/50 ring-offset-2 ring-offset-bg" : ""}`}
                  >
                    <EventCard
                      event={e}
                      index={Math.min(i, 8)}
                      onOpen={onOpen}
                      saved={isSaved(e.id)}
                      onToggleSave={onToggleSave}
                    />
                  </div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>

      {/* ---- map column ---- */}
      <section
        className={`h-full w-full border-l border-line lg:w-[42%] xl:w-[45%] ${
          mobileView === "list" ? "hidden lg:block" : "block"
        }`}
      >
        <MapPanel
          events={list}
          center={center}
          selected={selId}
          setSelected={setSelected}
          onOpen={onOpen}
          onSearchArea={onSearchArea}
          theme={theme}
          loading={loading}
          fit={tour}
        />
      </section>

      {/* ---- list/map toggle (small screens only) ---- */}
      <button
        onClick={() => setMobileView((v) => (v === "list" ? "map" : "list"))}
        className="accent-grad glow fixed bottom-6 left-1/2 z-[700] flex -translate-x-1/2 items-center gap-2 rounded-lg px-6 py-3 text-[15px] font-bold text-white active:scale-95 lg:hidden"
      >
        {mobileView === "list" ? (
          <>
            Map
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            </svg>
          </>
        ) : (
          <>
            List
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </>
        )}
      </button>
    </div>
  );
}

function Empty({ title, sub }) {
  return (
    <div className="mt-20 px-6 text-center">
      <h3 className="text-[18px] font-bold text-ink">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-sm text-[14px] text-ink-3">{sub}</p>
    </div>
  );
}
