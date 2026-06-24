import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { milesBetween } from "../api.js";

// Mapbox public token (pk.…) — set it in .env as VITE_MAPBOX_TOKEN.
mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN || "";
if (!mapboxgl.accessToken) {
  console.warn("Mapbox is not configured — set VITE_MAPBOX_TOKEN in your .env to see the map.");
}

const STYLES = {
  light: "mapbox://styles/mapbox/light-v11",
  dark: "mapbox://styles/mapbox/dark-v11",
};

// The interactive map that sits beside the results list on the website. Shows
// one photo pin per location, keeps selection in sync with the list, and offers
// a "search this area" pill after the user pans/zooms.
export default function MapPanel({ events, center, selected, setSelected, onOpen, onSearchArea, theme, loading, fit }) {
  const mapEl = useRef(null);
  const mapRef = useRef(null);
  const markers = useRef({});
  const selectedRef = useRef(selected);
  const programmatic = useRef(false);
  const [showSearch, setShowSearch] = useState(false);

  // init once
  useEffect(() => {
    if (mapRef.current || !mapEl.current) return;
    const map = new mapboxgl.Map({
      container: mapEl.current,
      style: STYLES[theme] || STYLES.light,
      center: [center.lng, center.lat],
      zoom: 11.5,
      attributionControl: true,
    });
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "bottom-right");
    mapRef.current = map;

    map.on("moveend", () => {
      if (programmatic.current) { programmatic.current = false; return; }
      setShowSearch(true);
    });

    const ro = new ResizeObserver(() => map.resize());
    ro.observe(mapEl.current);
    setTimeout(() => map.resize(), 60);

    return () => { ro.disconnect(); map.remove(); mapRef.current = null; markers.current = {}; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // recenter on a new search center
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const c = map.getCenter();
    if (Math.abs(c.lat - center.lat) < 1e-6 && Math.abs(c.lng - center.lng) < 1e-6) return;
    programmatic.current = true;
    setShowSearch(false);
    map.flyTo({ center: [center.lng, center.lat], zoom: 11.5, duration: 700 });
  }, [center.lat, center.lng]);

  // theme swap (DOM markers survive setStyle)
  useEffect(() => {
    if (mapRef.current) mapRef.current.setStyle(STYLES[theme] || STYLES.light);
  }, [theme]);

  // "show all on map" / venue results: frame every pin (a single venue zooms in,
  // a multi-city spread fits them all)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !fit) return;
    const pts = events.filter((e) => Number.isFinite(e.lat) && Number.isFinite(e.lng));
    if (!pts.length) return;
    const bounds = new mapboxgl.LngLatBounds();
    pts.forEach((p) => bounds.extend([p.lng, p.lat]));
    programmatic.current = true;
    setShowSearch(false);
    map.fitBounds(bounds, { padding: 64, maxZoom: 12, duration: 700 });
  }, [events, fit]);

  const makePinEl = (ev, count) => {
    const el = document.createElement("div");
    el.className = "pin-wrap";
    const badge = count > 1 ? `<span class="pin-count">${count}</span>` : "";
    const empty = ev.img ? "" : " photo-pin--empty";
    const style = ev.img ? ` style="background-image:url('${ev.img}')"` : "";
    el.innerHTML = `<div class="photo-pin${empty}${ev.live ? " live" : ""}" data-id="${ev.id}"${style}>${badge}</div>`;
    return el;
  };

  // (re)build markers when the event set changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    Object.values(markers.current).forEach((g) => g.marker.remove());
    markers.current = {};

    const groups = new Map();
    events.forEach((ev) => {
      if (!Number.isFinite(ev.lat) || !Number.isFinite(ev.lng)) return;
      const key = `${ev.lat.toFixed(4)},${ev.lng.toFixed(4)}`;
      (groups.get(key) || groups.set(key, []).get(key)).push(ev);
    });

    groups.forEach((group, key) => {
      const rep = group[0];
      const ids = group.map((e) => e.id);
      const el = makePinEl(rep, group.length);
      const marker = new mapboxgl.Marker({ element: el, anchor: "center" })
        .setLngLat([rep.lng, rep.lat])
        .addTo(map);
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        const sel = selectedRef.current;
        if (ids.includes(sel)) onOpen(group.find((x) => x.id === sel));
        else setSelected(ids[0]);
      });
      markers.current[key] = { marker, el, group, ids, count: group.length, shownId: rep.id };
    });
    setShowSearch(false);
  }, [events, setSelected, onOpen]);

  // reflect selection: highlight pin + pan to it
  useEffect(() => {
    selectedRef.current = selected;
    Object.values(markers.current).forEach((g) => {
      const inGroup = g.ids.includes(selected);
      if (g.count > 1) {
        const showId = inGroup ? selected : g.ids[0];
        if (showId !== g.shownId) {
          const ev = g.group.find((e) => e.id === showId);
          g.el.innerHTML = makePinEl(ev, g.count).innerHTML;
          g.shownId = showId;
        }
      }
      g.el.querySelector(".photo-pin")?.classList.toggle("active", inGroup);
    });
    if (!selected || !mapRef.current) return;
    const ev = events.find((e) => e.id === selected);
    if (ev) mapRef.current.panTo([ev.lng, ev.lat], { duration: 400 });
  }, [selected, events]);

  const handleSearchArea = () => {
    const map = mapRef.current;
    if (!map) return;
    const c = map.getCenter();
    const ne = map.getBounds().getNorthEast();
    const radiusMiles = milesBetween(c.lat, c.lng, ne.lat, ne.lng);
    setShowSearch(false);
    onSearchArea({ lat: c.lat, lng: c.lng, radiusMiles });
  };

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div ref={mapEl} className="absolute inset-0" />

      {showSearch && !loading && (
        <button
          onClick={handleSearchArea}
          className="accent-grad glow absolute left-1/2 top-4 z-10 flex -translate-x-1/2 items-center gap-2 rounded-lg px-5 py-2.5 text-[14px] font-bold text-white active:scale-95"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
            <path d="M21 12a9 9 0 1 1-3-6.7M21 4v4h-4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Search this area
        </button>
      )}

      {loading && (
        <div className="glass absolute left-1/2 top-4 z-10 flex -translate-x-1/2 items-center gap-2 rounded-lg px-5 py-2.5 text-[14px] font-bold text-ink shadow">
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-rausch/30 border-t-rausch" />
          Updating…
        </div>
      )}
    </div>
  );
}
