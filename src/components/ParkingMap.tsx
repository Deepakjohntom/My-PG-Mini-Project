import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from 'react-leaflet';
import L from 'leaflet';
import { Navigation, Car, MapPin } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in React-Leaflet
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Custom parking marker icon
const parkingIcon = new L.DivIcon({
  className: 'custom-parking-marker',
  html: `<div class="w-10 h-10 bg-primary rounded-full flex items-center justify-center shadow-lg border-2 border-white">
    <svg class="w-5 h-5 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <rect x="3" y="3" width="18" height="18" rx="2" stroke-width="2"/>
      <text x="12" y="16" text-anchor="middle" font-size="10" font-weight="bold" fill="currentColor">P</text>
    </svg>
  </div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40],
});

// User location marker
const userIcon = new L.DivIcon({
  className: 'custom-user-marker',
  html: `<div class="w-6 h-6 bg-blue-500 rounded-full border-4 border-white shadow-lg animate-pulse"></div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

interface ParkingLocation {
  id: string;
  name: string;
  address: string;
  pricePerHour: number;
  availableSlots: number;
  lat?: number;
  lng?: number;
}

interface ParkingMapProps {
  locations: ParkingLocation[];
  selectedLocation?: ParkingLocation | null;
  onSelectLocation?: (location: ParkingLocation) => void;
  userCoords?: { lat: number; lng: number } | null;
  showNavigation?: boolean;
  className?: string;
}

// Component to handle map centering
function MapController({
  center,
  locations
}: {
  center: { lat: number; lng: number } | null;
  locations: ParkingLocation[];
}) {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.flyTo([center.lat, center.lng], 14, { duration: 1 });
    } else if (locations.length > 0) {
      const validLocations = locations.filter(l => l.lat && l.lng);
      if (validLocations.length > 0) {
        const bounds = L.latLngBounds(
          validLocations.map(l => [l.lat!, l.lng!] as L.LatLngTuple)
        );
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    }
  }, [center, locations, map]);

  return null;
}

export default function ParkingMap({
  locations,
  selectedLocation,
  onSelectLocation,
  userCoords,
  showNavigation = false,
  className = "",
}: ParkingMapProps) {
  const [routeCoords, setRouteCoords] = useState<[number, number][]>([]);
  const [isLoadingRoute, setIsLoadingRoute] = useState(false);
  const mapRef = useRef<L.Map>(null);

  // Default center: 352 Bowery, New York
  const defaultCenter: [number, number] = [40.7269, -73.9922];

  // Fetch route when navigation is enabled
  useEffect(() => {
    if (showNavigation && userCoords && selectedLocation?.lat && selectedLocation?.lng) {
      fetchRoute();
    } else {
      setRouteCoords([]);
    }
  }, [showNavigation, userCoords, selectedLocation]);

  const fetchRoute = async () => {
    if (!userCoords || !selectedLocation?.lat || !selectedLocation?.lng) return;

    setIsLoadingRoute(true);
    try {
      // Using OSRM (Open Source Routing Machine) for directions
      const response = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${userCoords.lng},${userCoords.lat};${selectedLocation.lng},${selectedLocation.lat}?overview=full&geometries=geojson`
      );
      const data = await response.json();

      if (data.routes && data.routes.length > 0) {
        const coords = data.routes[0].geometry.coordinates.map(
          (coord: [number, number]) => [coord[1], coord[0]] as [number, number]
        );
        setRouteCoords(coords);
      }
    } catch (error) {
      console.error('Route fetch error:', error);
    } finally {
      setIsLoadingRoute(false);
    }
  };

  const handleGetDirections = (location: ParkingLocation) => {
    if (location.lat && location.lng) {
      // Open in Google Maps or Apple Maps based on device
      const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`;
      window.open(mapsUrl, '_blank');
    }
  };

  // Add coordinates to locations (simulated based on address)
  const locationsWithCoords = locations.map((loc, index) => ({
    ...loc,
    lat: loc.lat || 40.7128 + (index * 0.01) - 0.02,
    lng: loc.lng || -74.006 + (index * 0.012) - 0.03,
  }));

  return (
    <div className={`relative rounded-2xl overflow-hidden shadow-lg ${className}`}>
      <MapContainer
        center={userCoords ? [userCoords.lat, userCoords.lng] : defaultCenter}
        zoom={13}
        className="w-full h-full min-h-[300px]"
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapController
          center={userCoords}
          locations={locationsWithCoords}
        />

        {/* User location marker */}
        {userCoords && (
          <Marker position={[userCoords.lat, userCoords.lng]} icon={userIcon}>
            <Popup>
              <div className="text-center p-1">
                <p className="font-semibold">My Location</p>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Parking location markers */}
        {locationsWithCoords.map((location) => (
          <Marker
            key={location.id}
            position={[location.lat!, location.lng!]}
            icon={parkingIcon}
            eventHandlers={{
              click: () => onSelectLocation?.(location as any),
            }}
          >
            <Popup>
              <div className="p-2 min-w-[200px]">
                <h3 className="font-bold text-base mb-1">{location.name}</h3>
                <p className="text-sm text-gray-600 mb-2">{location.address}</p>
                <div className="flex justify-between items-center mb-3">
                  <span className="text-lg font-bold text-primary">
                    ${location.pricePerHour}/hr
                  </span>
                  <span className="text-sm bg-green-100 text-green-700 px-2 py-1 rounded-full">
                    {location.availableSlots} spots
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => onSelectLocation?.(location as any)}
                    className="flex-1 bg-primary text-primary-foreground px-3 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-1"
                  >
                    <Car className="w-4 h-4" />
                    Select
                  </button>
                  <button
                    onClick={() => handleGetDirections(location)}
                    className="bg-secondary text-secondary-foreground px-3 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-1"
                  >
                    <Navigation className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Route polyline */}
        {routeCoords.length > 0 && (
          <Polyline
            positions={routeCoords}
            color="#FACC15"
            weight={4}
            opacity={0.8}
          />
        )}
      </MapContainer>

      {/* Loading overlay for route */}
      {isLoadingRoute && (
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
          <div className="bg-white rounded-lg px-4 py-2 flex items-center gap-2 shadow-lg">
            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <span className="text-sm font-medium">Loading route...</span>
          </div>
        </div>
      )}

      {/* Get my location button */}
      <button
        onClick={() => {
          if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
              (position) => {
                const coords = {
                  lat: position.coords.latitude,
                  lng: position.coords.longitude,
                };
                if (mapRef.current) {
                  mapRef.current.flyTo([coords.lat, coords.lng], 14);
                }
              },
              (error) => console.error('Geolocation error:', error)
            );
          }
        }}
        className="absolute bottom-4 right-4 z-[1000] bg-white rounded-full p-3 shadow-lg hover:bg-gray-50 transition-colors"
        title="Get my location"
      >
        <MapPin className="w-5 h-5 text-primary" />
      </button>
    </div>
  );
}
