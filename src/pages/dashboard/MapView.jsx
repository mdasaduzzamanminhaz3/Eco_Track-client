import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Ic } from "../../components/ui/Icons";
import { PageHeader } from "../../components/ui/PageHeader";
import { useTheme } from "../../hooks/useTheme";
import apiClient from "../../services/api-client";
import { asList } from "../../services/api-utils";
import { SkeletonBlock, SkeletonRegion } from "../../components/ui/Skeleton";

// Custom marker (avoids Leaflet's default icon path issue in bundlers).
const createCustomIcon = (color, isUser = false) =>
  new L.DivIcon({
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
        <div style="padding:2px 8px;border-radius:4px;font-size:10px;font-weight:600;margin-bottom:3px;background:${isUser ? color : "#fff"};color:${isUser ? "#fff" : color};border:1px solid ${color};white-space:nowrap;">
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

// Bangladesh-wide default view; focuses on the first hub once loaded.
const BANGLADESH_CENTER = [23.685, 90.3563];

function distanceKm(from, hub) {
  if (!from) return null;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(Number(hub.latitude) - from.lat);
  const dLng = toRad(Number(hub.longitude) - from.lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.lat)) * Math.cos(toRad(Number(hub.latitude))) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function MapView() {
  const { dark } = useTheme();
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [userLocation, setUserLocation] = useState(null);
  const [mapCenter, setMapCenter] = useState(BANGLADESH_CENTER);
  const [zoomLevel, setZoomLevel] = useState(7);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    let active = true;
    apiClient
      .get("/hubs/")
      .then((res) => {
        if (!active) return;
        const data = asList(res.data);
        setHubs(data);
        if (data[0]) {
          setSelected(data[0].id);
          setMapCenter([Number(data[0].latitude), Number(data[0].longitude)]);
          setZoomLevel(13);
        }
      })
      .catch(() => active && setLoadFailed(true))
      .finally(() => {
        if (active) setLoading(false);
      });
    // "You" marker only from real geolocation, when the user grants it.
    navigator.geolocation?.getCurrentPosition(
      (pos) => {
        if (active) {
          setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        }
      },
      () => {},
      { timeout: 8000 },
    );
    return () => {
      active = false;
    };
  }, []);

  const filtered = hubs.filter(
    (hub) =>
      hub.name.toLowerCase().includes(query.toLowerCase()) ||
      (hub.accepted_categories || "").toLowerCase().includes(query.toLowerCase()) ||
      (hub.address || "").toLowerCase().includes(query.toLowerCase()),
  );

  const focusHub = (hub) => {
    setSelected(hub.id);
    setMapCenter([Number(hub.latitude), Number(hub.longitude)]);
    setZoomLevel(14);
  };

  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-7">
      <PageHeader eyebrow="Recycling hubs" title="Hubs" subtitle="Hubs that accept sorted waste, with opening hours. Coverage is growing across Bangladesh." />

      <div className="grid gap-4 lg:h-[520px] lg:grid-cols-[280px_minmax(0,1fr)]">
        {/* Hub list */}
        <section className="card order-2 flex min-h-0 flex-col overflow-hidden lg:order-1" aria-label="Recycling hubs">
          <div className="border-b border-line p-3">
            <label className="flex min-h-11 items-center gap-2 rounded-md border border-line bg-canvas px-3 py-2.5 text-muted focus-within:border-primary">
              <Ic n="search" s={15} />
              <span className="sr-only">Search hubs</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search hub, area or category…"
                className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
              />
            </label>
          </div>
          <ul className="max-h-64 flex-1 divide-y divide-line overflow-y-auto lg:max-h-none">
            {loading && (
              <li>
                <SkeletonRegion label="Loading hubs" className="divide-y divide-line">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="px-4 py-3.5">
                      <SkeletonBlock className="h-4 w-32" />
                      <SkeletonBlock className="mt-2 h-3 w-44" />
                      <SkeletonBlock className="mt-1.5 h-3 w-36" />
                    </div>
                  ))}
                </SkeletonRegion>
              </li>
            )}
            {!loading && filtered.map((hub) => (
              <li key={hub.id}>
                <button
                  type="button"
                  onClick={() => focusHub(hub)}
                  aria-pressed={selected === hub.id}
                  className={`relative min-h-16 w-full cursor-pointer px-4 py-3.5 text-left transition-colors ${
                    selected === hub.id ? "bg-accent-soft" : "hover:bg-soft"
                  }`}
                >
                  <span className="block font-display text-[15px] font-bold text-ink">{hub.name}</span>
                  <span className="mt-1 flex items-center gap-2 text-xs text-muted">
                    <span className="inline-flex items-center gap-1">
                      <Ic n="location" s={12} /> {hub.address || "Bangladesh"}
                      {distanceKm(userLocation, hub) !== null &&
                        ` · ${distanceKm(userLocation, hub).toFixed(1)} km`}
                    </span>
                  </span>
                  <span className="mt-1 block text-xs font-medium text-muted">
                    Accepts: {hub.accepted_categories || "All types"}
                  </span>
                </button>
              </li>
            ))}
            {!loading && filtered.length === 0 && (
              <li className="px-4 py-6 text-sm text-muted">
                {loadFailed
                  ? "Could not load hubs. Check your connection and refresh."
                  : "No hubs match your search."}
              </li>
            )}
          </ul>
        </section>

        {/* Map */}
        <div className="relative order-1 h-[380px] overflow-hidden rounded-[10px] border border-line sm:h-[440px] lg:order-2 lg:h-auto">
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
            {userLocation && (
              <Marker position={[userLocation.lat, userLocation.lng]} icon={createCustomIcon("#e4572e", true)}>
                <Popup>
                  <span className="font-semibold">You are here</span>
                </Popup>
              </Marker>
            )}
            {hubs.map((hub) => (
              <Marker
                key={hub.id}
                position={[Number(hub.latitude), Number(hub.longitude)]}
                icon={createCustomIcon("#1e4d3b", false)}
                eventHandlers={{ click: () => setSelected(hub.id) }}
              >
                <Popup>
                  <strong>{hub.name}</strong>
                  <br />
                  <span style={{ fontSize: 11 }}>Accepts: {hub.accepted_categories || "All types"}</span>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
}
