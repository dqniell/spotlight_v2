import { AnimatePresence } from "motion/react";
import { EventCard } from "../components/EventCard.jsx";

// Favorites page — a responsive grid of every saved event.
export default function Saved({ saved, isSaved, onToggleSave, onOpen, onBrowse }) {
  const list = Object.values(saved || {});

  return (
    <div className="thin-scroll h-full overflow-y-auto">
      <div className="mx-auto max-w-[1200px] px-5 py-7">
        <h1 className="font-display text-[30px] font-bold tracking-tight text-ink">Favorites</h1>
        <p className="mt-1 text-[14px] text-ink-3">
          {list.length ? `${list.length} saved ${list.length === 1 ? "event" : "events"}` : "Events you save show up here."}
        </p>

        {list.length === 0 ? (
          <div className="mt-20 text-center">
            <div className="accent-grad glow mx-auto grid h-16 w-16 place-items-center rounded-xl text-white">
              <svg width="30" height="30" viewBox="0 0 24 24">
                <path
                  d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                  fill="currentColor"
                />
              </svg>
            </div>
            <h3 className="mt-4 text-[18px] font-bold text-ink">No favorites yet</h3>
            <p className="mx-auto mt-1.5 max-w-sm text-[14px] text-ink-3">
              Tap the heart on any event to save it for later.
            </p>
            <button onClick={onBrowse} className="accent-grad glow mt-5 rounded-lg px-6 py-3 text-[15px] font-bold text-white active:scale-95">
              Browse events
            </button>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence mode="popLayout">
              {list.map((e, i) => (
                <EventCard
                  key={e.id}
                  event={e}
                  index={Math.min(i, 8)}
                  onOpen={onOpen}
                  saved={isSaved(e.id)}
                  onToggleSave={onToggleSave}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
