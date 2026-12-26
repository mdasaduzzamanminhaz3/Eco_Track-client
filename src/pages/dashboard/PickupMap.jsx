import { useEffect, useMemo, useState, useRef } from "react";
import { MapContainer, TileLayer } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-routing-machine/dist/leaflet-routing-machine.css";
import "leaflet-routing-machine";

const greenMarkerIcon = 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png';
const redMarkerIcon = 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png';
const markerShadow = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png';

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

    const startIcon = L.icon({ iconUrl: greenMarkerIcon, shadowUrl: markerShadow, iconSize: [25, 41], iconAnchor: [12, 41] });
    const endIcon = L.icon({ iconUrl: redMarkerIcon, shadowUrl: markerShadow, iconSize: [25, 41], iconAnchor: [12, 41] });

    routingEngineRef.current = L.Routing.control({
      waypoints: [
        L.latLng(userCoords[0], userCoords[1]),
        L.latLng(destinationCoords[0], destinationCoords[1])
      ],
      lineOptions: { styles: [{ color: "#059669", weight: 6, opacity: 0.85 }] },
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
          className: i === 0 ? "bg-emerald-600 text-white font-bold text-xs px-2.5 py-1 rounded-md shadow-md border-0" : "bg-red-600 text-white font-bold text-xs px-2.5 py-1 rounded-md shadow-md border-0"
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
      <div className="absolute top-3 left-3 z-[1000] min-w-[170px] rounded-2xl border border-line bg-surface/95 p-3.5 shadow-lg backdrop-blur sm:top-4 sm:left-4 sm:p-4">
        <h4 className="mb-2 text-xs font-bold tracking-wider text-ink uppercase">Trip overview</h4>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="text-muted">Distance</span>
            <span className="font-bold text-primary dark:text-accent">{distanceInfo.distance}</span>
          </div>
          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="text-muted">Est. time</span>
            <span className="font-bold text-primary dark:text-accent">{distanceInfo.duration}</span>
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