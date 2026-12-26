import { useEffect, useMemo, useState, useRef } from "react";
import { MapContainer, TileLayer } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";
import "leaflet-routing-machine";

// Inline SVG pin markers (pine = recycler, orange = pickup point).
const pinIcon = (color) =>
  new L.DivIcon({
    html: `<svg width="28" height="36" viewBox="0 0 24 32" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a9 9 0 0 0-9 9c0 6.5 9 21 9 21s9-14.5 9-21a9 9 0 0 0-9-9z" fill="#fffdf7"/><circle cx="12" cy="10" r="3.5" fill="${color}"/></svg>`,
    className: "custom-leaflet-icon",
    iconSize: [28, 36],
    iconAnchor: [14, 36],
  });

const PickupMap = ({ pickupLat, pickupLng, pickupAddress, customerName }) => {
  // default location 
  const [userCoords, setUserCoords] = useState([23.8103, 90.4125]); 
  const [distanceInfo, setDistanceInfo] = useState({ distance: "0 KM", duration: "0 Mins" });
  const routingEngineRef = useRef(null);
  const mapInstanceRef = useRef(null);

  const destinationCoords = useMemo(
    () => [parseFloat(pickupLat) || 23.8683, parseFloat(pickupLng) || 90.4004],
    [pickupLat, pickupLng],
  );
  const displayName = customerName || "User";

  // 1.live tracking logic
  useEffect(() => {
    if (navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const newCoords = [position.coords.latitude, position.coords.longitude];
          setUserCoords(newCoords);
        },
        (error) => {
          console.error("Location error:", error.message);
          // default location
        },
        { 
          enableHighAccuracy: true, 
          timeout: 30000, 
          maximumAge: 10000 
        }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, []);

  // 2. route & map update logic
  useEffect(() => {
    if (mapInstanceRef.current && userCoords) {
      if (routingEngineRef.current) {
        routingEngineRef.current.setWaypoints([
          L.latLng(userCoords[0], userCoords[1]),
          L.latLng(destinationCoords[0], destinationCoords[1])
        ]);
      }
    }
  }, [userCoords, destinationCoords]);

  const initializeRouting = (mapInstance) => {
    mapInstanceRef.current = mapInstance;

    const startIcon = pinIcon("#1e4d3b");
    const endIcon = pinIcon("#e4572e");

    routingEngineRef.current = L.Routing.control({
      waypoints: [
        L.latLng(userCoords[0], userCoords[1]),
        L.latLng(destinationCoords[0], destinationCoords[1])
      ],
      lineOptions: { styles: [{ color: "#e4572e", weight: 5, opacity: 0.9 }] },
      addWaypoints: false,
      draggableWaypoints: false,
      fitSelectedRoutes: true,
      show: false,
      createMarker: (i, waypoint) => {
        const marker = L.marker(waypoint.latLng, { icon: i === 0 ? startIcon : endIcon });
        marker.bindTooltip(i === 0 ? "YOU" : `USER: ${displayName}`, {
          permanent: true,
          direction: "top",
          offset: [0, -40],
          className: i === 0 ? "bg-[#1e4d3b] text-white font-mono font-semibold text-[11px] px-2.5 py-1 rounded-[4px] border-0" : "bg-[#e4572e] text-white font-mono font-semibold text-[11px] px-2.5 py-1 rounded-[4px] border-0"
        });
        return marker;
      }
    }).addTo(mapInstance);

    routingEngineRef.current.on("routesfound", (e) => {
      const summary = e.routes[0].summary;
      setDistanceInfo({
        distance: `${(summary.totalDistance / 1000).toFixed(1)} KM`,
        duration: `${Math.round(summary.totalTime / 60)} Mins`
      });
    });
  };

  return (
    <div className="w-full h-full relative">
      <div className="absolute top-3 left-3 z-[1000] min-w-[170px] rounded-[10px] border border-line bg-surface p-3.5 sm:top-4 sm:left-4 sm:p-4">
        <h4 className="eyebrow-muted mb-2">Trip overview</h4>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="text-muted">Distance</span>
            <span className="num font-semibold text-ink">{distanceInfo.distance}</span>
          </div>
          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="text-muted">Est. time</span>
            <span className="num font-semibold text-ink">{distanceInfo.duration}</span>
          </div>
          {pickupAddress && (
            <p className="max-w-[220px] truncate pt-1 text-xs text-muted" title={pickupAddress}>
              {pickupAddress}
            </p>
          )}
        </div>
      </div>

      <MapContainer
        center={userCoords}
        zoom={13}
        style={{ height: "100%", width: "100%" }}
        whenReady={(mapEvent) => initializeRouting(mapEvent.target)}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      </MapContainer>
    </div>
  );
};

export default PickupMap;