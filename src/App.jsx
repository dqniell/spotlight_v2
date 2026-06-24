import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Header from "./components/Header.jsx";
import Explore from "./screens/Explore.jsx";
import Saved from "./screens/Saved.jsx";
import Profile from "./screens/Profile.jsx";
import Auth from "./screens/Auth.jsx";
import EventDetail from "./components/EventDetail.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import { fetchEvents, areaLabel } from "./api.js";
import { DEFAULT_CENTER, DATE_PRESETS } from "./data.js";
import { me, logout, fetchFavorites, mergeFavorites, addFavorite, removeFavorite } from "./auth.js";

const favsToMap = (list) => (list || []).reduce((m, e) => { if (e?.id) m[e.id] = e; return m; }, {});

export default function App() {
  const [tab, setTab] = useState("explore");
  const [cat, setCat] = useState("all");
  const [openEvent, setOpenEvent] = useState(null);

  // theme — persisted, applied to <html>
  const [theme, setTheme] = useState(() => localStorage.getItem("spotlight-theme") || "light");
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("spotlight-theme", theme);
  }, [theme]);
  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  // query state: where + when
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [radius, setRadius] = useState(15); // miles
  const [dateRange, setDateRange] = useState(() => {
    const p = DATE_PRESETS.find((x) => x.id === "week");
    return { id: p.id, label: p.label, ...p.make() };
  });

  // results
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // "show all on map" override — an artist/venue search result set that replaces
  // the area feed until cleared (or the area/date changes)
  const [tourEvents, setTourEvents] = useState(null);

  // account (optional — the site works as a guest; sign-in adds favorite sync)
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  // favorites — full event objects; localStorage is the guest store + cache
  const [savedMap, setSavedMap] = useState(() => {
    try {
      const v = JSON.parse(localStorage.getItem("spotlight-favorites") || "{}");
      return v && typeof v === "object" && !Array.isArray(v) ? v : {};
    } catch { return {}; }
  });
  useEffect(() => {
    try { localStorage.setItem("spotlight-favorites", JSON.stringify(savedMap)); } catch { /* ignore */ }
  }, [savedMap]);
  const isSaved = (id) => Object.prototype.hasOwnProperty.call(savedMap, id);
  const toggleSave = (event) =>
    setSavedMap((prev) => {
      const next = { ...prev };
      const removing = !!next[event.id];
      if (removing) delete next[event.id];
      else next[event.id] = event;
      if (user) (removing ? removeFavorite(event.id) : addFavorite(event)).catch(() => {});
      return next;
    });

  const applyHome = useCallback((u) => {
    if (u && Number.isFinite(u.homeLat) && Number.isFinite(u.homeLng)) {
      setRadius(15);
      setCenter({ lat: u.homeLat, lng: u.homeLng, label: u.city || "Home" });
    }
  }, []);

  const handleUserChange = useCallback((u) => { setUser(u); applyHome(u); }, [applyHome]);

  // restore a session on load, then pull the account's saved events
  useEffect(() => {
    (async () => {
      try {
        const u = await me();
        if (u) {
          setUser(u);
          applyHome(u);
          try { setSavedMap(favsToMap(await fetchFavorites())); } catch { /* keep cache */ }
        }
      } finally {
        setAuthReady(true);
      }
    })();
  }, [applyHome]);

  const handleAuthed = useCallback(async (u) => {
    setUser(u);
    setShowAuth(false);
    applyHome(u);
    try {
      const local = Object.values(savedMap);
      const merged = local.length ? await mergeFavorites(local) : await fetchFavorites();
      setSavedMap(favsToMap(merged));
    } catch { /* keep whatever we have */ }
  }, [savedMap, applyHome]);

  const handleLogout = useCallback(async () => {
    await logout();
    setUser(null);
    setShowProfile(false);
    setSavedMap({});
  }, []);

  // fetch whenever location, radius, or date window changes
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setTourEvents(null); // any area/date change exits "show all on map"
    fetchEvents({ lat: center.lat, lng: center.lng, radiusMiles: radius, startISO: dateRange.startISO, endISO: dateRange.endISO })
      .then((list) => { if (!cancelled) setEvents(list); })
      .catch((e) => { if (!cancelled) { setError(e.message || "Could not load events"); setEvents([]); } })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [center.lat, center.lng, radius, dateRange.startISO, dateRange.endISO]);

  const searchPlace = useCallback(({ lat, lng, label }) => {
    setRadius(15);
    setCenter({ lat, lng, label });
  }, []);

  const searchArea = useCallback(({ lat, lng, radiusMiles }) => {
    setRadius(Math.min(60, Math.max(2, Math.round(radiusMiles))));
    setCenter((prev) => ({ lat, lng, label: prev.label }));
    areaLabel(lat, lng).then((label) => { if (label) setCenter((prev) => ({ ...prev, label })); });
  }, []);

  const showArtist = useCallback((evs) => {
    if (!evs?.length) return;
    setTourEvents(evs);
    setTab("explore");
    setOpenEvent(null);
  }, []);

  const displayed = tourEvents && tourEvents.length ? tourEvents : events;

  return (
    <div className="flex h-[100dvh] flex-col bg-canvas">
      <Header
        tab={tab}
        setTab={setTab}
        center={center}
        dateRange={dateRange}
        setDateRange={setDateRange}
        cat={cat}
        setCat={setCat}
        onSearchPlace={searchPlace}
        onShowArtist={showArtist}
        onOpenEvent={setOpenEvent}
        theme={theme}
        onToggleTheme={toggleTheme}
        user={user}
        onAccount={() => (user ? setShowProfile(true) : setShowAuth(true))}
        resultCount={displayed.length}
        loading={loading}
      />

      <main className="min-h-0 flex-1">
        <ErrorBoundary resetKey={tab}>
          {tab === "explore" ? (
            <Explore
              events={displayed}
              loading={loading}
              error={error}
              cat={cat}
              dateRange={dateRange}
              center={center}
              onOpen={setOpenEvent}
              isSaved={isSaved}
              onToggleSave={toggleSave}
              onSearchArea={searchArea}
              theme={theme}
              tour={!!(tourEvents && tourEvents.length)}
              onClearTour={() => setTourEvents(null)}
            />
          ) : (
            <Saved
              saved={savedMap}
              isSaved={isSaved}
              onToggleSave={toggleSave}
              onOpen={setOpenEvent}
              onBrowse={() => setTab("explore")}
            />
          )}
        </ErrorBoundary>
      </main>

      {/* event detail modal */}
      <AnimatePresence>
        {openEvent && (
          <EventDetail
            event={openEvent}
            onClose={() => setOpenEvent(null)}
            saved={isSaved(openEvent.id)}
            onToggleSave={toggleSave}
          />
        )}
      </AnimatePresence>

      {/* auth modal — Auth is an absolute-fill sheet, so give it a sized box */}
      <AnimatePresence>
        {showAuth && (
          <motion.div
            className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowAuth(false)}
          >
            <div
              className="relative h-[620px] max-h-[92vh] w-full max-w-[420px] overflow-hidden rounded-xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Auth onAuthed={handleAuthed} onClose={() => setShowAuth(false)} initialMode="login" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* profile modal */}
      <AnimatePresence>
        {showProfile && user && (
          <Modal onClose={() => setShowProfile(false)}>
            <div className="relative">
              <button
                onClick={() => setShowProfile(false)}
                className="glass absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-lg text-ink shadow active:scale-90"
                aria-label="Close"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                </svg>
              </button>
              <Profile
                theme={theme}
                onToggleTheme={toggleTheme}
                user={user}
                onOpenAuth={() => { setShowProfile(false); setShowAuth(true); }}
                onLogout={handleLogout}
                onUserChange={handleUserChange}
              />
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

// shared centered modal shell (backdrop + card)
function Modal({ children, onClose }) {
  return (
    <>
      <motion.div
        className="fixed inset-0 z-[1000] bg-black/55 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <div className="fixed inset-0 z-[1001] flex items-center justify-center p-4">
        <motion.div
          className="thin-scroll max-h-[92vh] w-full max-w-[440px] overflow-y-auto rounded-xl bg-bg shadow-2xl"
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.97 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          onClick={(e) => e.stopPropagation()}
        >
          {children}
        </motion.div>
      </div>
    </>
  );
}
