import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { Ic } from "../../components/ui/Icons";
import { PageHeader } from "../../components/ui/PageHeader";
import { useTheme } from "../../hooks/useTheme";

// Custom marker (avoids Leaflet's default icon path issue in bundlers).
const createCustomIcon = (color, isUser = false) =>
  new L.DivIcon({
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
        <div style="padding:2px 8px;border-radius:6px;font-size:10px;font-weight:600;margin-bottom:3px;background:${isUser ? color : "#fff"};color:${isUser ? "#fff" : color};border:1px solid ${color};white-space:nowrap;box-shadow:0 2px 4px rgba(0,0,0,0.2);">
          ${isUser ? "You" : "Hub"}
        </div>
        <svg width="${isUser ? 28 : 22}" height="${isUser ? 28 : 22}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"></path>
          <circle cx="12" cy="10" r="3" fill="${color}"></circle>
        </svg>
      </div>`,
    className: "custom-leaflet-icon",
    iconSize: [30, 42],
    iconAnchor: [0, 0],
  });

function ChangeView({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom, { animate: true, duration: 0.8 });
  }, [center, zoom, map]);
  return null;
}

// Demo recycling hubs around Dhaka (no hubs endpoint yet).
const CENTERS = [
  { n: "GreenCycle Hub", d: "0.8 km", t: "Plastic, Paper", r: 4.8, lat: 23.7461, lng: 90.3742 },
  { n: "EcoRecycle Center", d: "1.4 km", t: "Metal, Glass", r: 4.6, lat: 23.7925, lng: 90.4156 },
  { n: "Nature's Loop", d: "2.1 km", t: "Organic, Plastic", r: 4.9, lat: 23.8069, lng: 90.3687 },
  { n: "Urban Green Co.", d: "3.2 km", t: "All types", r: 4.7, lat: 23.8683, lng: 90.4004 },
];

const USER_LOCATION = { lat: 23.7561, lng: 90.3842 };

export function MapView() {
  const { dark } = useTheme();
  const [mapCenter, setMapCenter] = useState([23.7461, 90.3742]);
  const [zoomLevel, setZoomLevel] = useState(13);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(CENTERS[0].n);

  const filtered = CENTERS.filter(
    (c) =>
      c.n.toLowerCase().includes(query.toLowerCase()) ||
      c.t.toLowerCase().includes(query.toLowerCase()),
  );

  const focusHub = (hub) => {
    setSelected(hub.n);
    setMapCenter([hub.lat, hub.lng]);
    setZoomLevel(14);
  };

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-7">
      <PageHeader title="Map" subtitle="Find verified recyclers near your location." />

      <div className="grid gap-4 lg:h-[520px] lg:grid-cols-[280px_1fr]">
        {/* Hub list */}
        <section className="card order-2 flex min-h-0 flex-col overflow-hidden lg:order-1" aria-label="Recycling hubs">
          <div className="border-b border-line p-3">
            <label className="flex items-center gap-2 rounded-xl bg-soft px-3 py-2.5 text-muted">
              <Ic n="search" s={15} />
              <span className="sr-only">Search recyclers</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search recyclers…"
                className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
              />
            </label>
          </div>
          <ul className="max-h-64 flex-1 space-y-2 overflow-y-auto p-3 lg:max-h-none">
            {filtered.map((hub) => (
              <li key={hub.n}>
                <button
                  type="button"
                  onClick={() => focusHub(hub)}
                  aria-pressed={selected === hub.n}
                  className={`w-full cursor-pointer rounded-xl border p-3.5 text-left transition-colors ${
                    selected === hub.n
                      ? "border-accent/50 bg-accent-soft"
                      : "border-line bg-surface hover:bg-soft"
                  }`}
                >
                  <span className="block text-sm font-semibold text-ink">{hub.n}</span>
                  <span className="mt-1 flex items-center gap-2 text-xs text-muted">
                    <span className="inline-flex items-center gap-1">
                      <Ic n="location" s={12} /> {hub.d}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Ic n="star" s={12} c="#f59e0b" /> {hub.r}
                    </span>
                  </span>
                  <span className="mt-1 block text-xs font-medium text-primary dark:text-accent">
                    Accepts: {hub.t}
                  </span>
                </button>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="py-6 text-center text-sm text-muted">No hubs match your search.</li>
            )}
          </ul>
        </section>

        {/* Map */}
        <div className="relative order-1 h-[380px] overflow-hidden rounded-2xl border border-line sm:h-[440px] lg:order-2 lg:h-auto">
          <MapContainer center={mapCenter} zoom={zoomLevel} className="h-full w-full" zoomControl={false}>
            <TileLayer
              url={
                dark
                  ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                  : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
              }
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
            <ChangeView center={mapCenter} zoom={zoomLevel} />
            <Marker position={[USER_LOCATION.lat, USER_LOCATION.lng]} icon={createCustomIcon("#059669", true)}>
              <Popup>
                <span className="font-semibold">You are here</span>
              </Popup>
            </Marker>
            {CENTERS.map((hub) => (
              <Marker key={hub.n} position={[hub.lat, hub.lng]} icon={createCustomIcon("#059669", false)}>
                <Popup>
                  <strong>{hub.n}</strong>
                  <br />
                  <span style={{ fontSize: 11 }}>Accepts: {hub.t}</span>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
}
