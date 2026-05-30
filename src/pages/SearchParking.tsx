import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Search, MapPin, Sparkles, Car, Bike, Truck, X } from 'lucide-react'; // Added X
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import LocationSearchInput from '@/components/LocationSearchInput';
import { useApp } from '@/context/AppContext';
import { VehicleType, vehiclePriceMultipliers } from '@/context/AppContext';
import api from '@/api/axios'; // Added api import

export default function SearchParking() {
  const navigate = useNavigate();
  const { setSearchParams } = useApp();
  const [location, setLocation] = useState('');
  const [locationCoords, setLocationCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [arrivalDate, setArrivalDate] = useState('');
  const [arrivalTime, setArrivalTime] = useState('');
  const [departureTime, setDepartureTime] = useState('');
  const [vehicleType, setVehicleType] = useState<VehicleType>('car');

  const [isLocating, setIsLocating] = useState(false);

  // Filter Logic
  const [availablePlaces, setAvailablePlaces] = useState<string[]>([]);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [allLocations, setAllLocations] = useState<any[]>([]);

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const res = await api.get("/locations");
        const locs = res.data;
        setAllLocations(locs);

        // Extract unique, non-empty place names
        const names = Array.from(new Set(locs.map((l: any) => l.place_name).filter((n: any) => n && n.trim().length > 0))) as string[];
        setAvailablePlaces(names);
      } catch (error) {
        console.error("Failed to fetch locations", error);
      }
    };
    fetchLocations();
  }, []);

  const handleLocationChange = (value: string, coords?: { lat: number; lng: number }) => {
    setLocation(value);
    if (coords) {
      setLocationCoords(coords);
    }
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        setLocationCoords(coords);

        // Reverse geocode to get address
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.lat}&lon=${coords.lng}`
          );
          const data = await response.json();
          setLocation(data.display_name || "Current Location");
        } catch (error) {
          console.error("Reverse geocoding failed", error);
          setLocation("Current Location");
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        console.error("Error getting location", error);
        alert("Unable to retrieve your location");
        setIsLocating(false);
      }
    );
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({
      location,
      placeName: placeNameFilter,
      arrivalDate,
      arrivalTime,
      departureTime,
      vehicleType,
      ...(locationCoords && { coords: locationCoords }),
    });
    navigate('/parking-list');
  };

  const vehicleOptions: { type: VehicleType; label: string; icon: React.ReactNode; multiplier: number }[] = [
    { type: 'bike', label: 'Bike', icon: <Bike className="w-5 h-5" />, multiplier: vehiclePriceMultipliers.bike },
    { type: 'car', label: 'Car', icon: <Car className="w-5 h-5" />, multiplier: vehiclePriceMultipliers.car },
    { type: 'truck', label: 'Truck', icon: <Truck className="w-5 h-5" />, multiplier: vehiclePriceMultipliers.truck },
  ];



  const handleFilterClick = () => {
    setShowFilterModal(true);
  };

  const [placeNameFilter, setPlaceNameFilter] = useState('');

  const handlePlaceSelect = (placeName: string) => {
    // setLocation(placeName); // User requested not to update text
    setPlaceNameFilter(placeName);

    // Check if we can find coordinates for this place from our loaded locations
    // This is a naive check (first match)
    const matchedLoc = allLocations.find((l: any) => l.place_name === placeName);
    if (matchedLoc && matchedLoc.cords_lat && matchedLoc.cords_lng) {
      setLocationCoords({
        lat: matchedLoc.cords_lat,
        lng: matchedLoc.cords_lng
      });
    } else if (matchedLoc) {
      // Fallback: If no explicit coords, maybe we can use the address or just let the search logic handle it?
      // For now, let's reset coords if not found to avoid mismatch, or keep previous?
      // Better to reset if we picked a new place entirely.
      setLocationCoords(null);
    }

    setShowFilterModal(false);
  };

  return (
    <div className="min-h-screen flex flex-col animate-pop-in">
      <Navbar />

      <main className="flex-1 pt-20">
        <section className="section-padding">
          <div className="container-tight max-w-3xl">
            {/* Header */}
            <div className="text-center mb-12">
              <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
                Find Your <span className="gradient-text">Perfect Spot</span>
              </h1>
              <p className="text-muted-foreground text-lg">
                Enter your details to discover available parking near you
              </p>
            </div>

            {/* Search Form */}
            <form onSubmit={handleSearch} className="glass-card p-6 md:p-8 relative">
              <div className="space-y-6">
                {/* Location with Autocomplete */}
                <div className="animate-pop-in" style={{ animationDelay: '0.1s' }}>
                  <label className="block text-sm font-medium mb-2">
                    <MapPin className="inline-block w-4 h-4 mr-1" />
                    Where are you going?
                  </label>
                  <LocationSearchInput
                    value={location}
                    onChange={handleLocationChange}
                    placeholder="Search for an address, city, or landmark..."
                    onFilterClick={handleFilterClick}
                  />
                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    disabled={isLocating}
                    className="mt-2 text-sm text-primary hover:underline flex items-center gap-1"
                  >
                    {isLocating ? (
                      <Sparkles className="w-3 h-3 animate-spin" />
                    ) : (
                      <MapPin className="w-3 h-3" />
                    )}
                    Use Current Location
                  </button>
                  {locationCoords && (
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-primary" />
                      Location found: {locationCoords.lat.toFixed(4)}, {locationCoords.lng.toFixed(4)}
                    </p>
                  )}
                </div>

                {/* Vehicle Type Selection */}
                <div className="animate-pop-in" style={{ animationDelay: '0.2s' }}>
                  <label className="block text-sm font-medium mb-2">
                    <Car className="inline-block w-4 h-4 mr-1" />
                    Vehicle Type
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {vehicleOptions.map((option) => (
                      <button
                        key={option.type}
                        type="button"
                        onClick={() => setVehicleType(option.type)}
                        className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${vehicleType === option.type
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border hover:border-primary/50 hover:bg-secondary/50'
                          }`}
                      >
                        {option.icon}
                        <span className="font-medium">{option.label}</span>
                        <span className="text-xs text-muted-foreground">
                          {option.multiplier === 1 ? 'Standard' : option.multiplier < 1 ? `${option.multiplier * 100}% off` : `${option.multiplier * 100}%`}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date */}
                <div className="animate-pop-in" style={{ animationDelay: '0.3s' }}>
                  <label className="block text-sm font-medium mb-2">
                    <Calendar className="inline-block w-4 h-4 mr-1" />
                    Arriving Date
                  </label>
                  <input
                    type="date"
                    value={arrivalDate}
                    onChange={(e) => setArrivalDate(e.target.value)}
                    className="input-premium"
                    required
                  />
                </div>

                {/* Time Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pop-in" style={{ animationDelay: '0.4s' }}>
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      <Clock className="inline-block w-4 h-4 mr-1" />
                      Arriving Time
                    </label>
                    <input
                      type="time"
                      value={arrivalTime}
                      onChange={(e) => setArrivalTime(e.target.value)}
                      className="input-premium"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      <Clock className="inline-block w-4 h-4 mr-1" />
                      Leaving Time
                    </label>
                    <input
                      type="time"
                      value={departureTime}
                      onChange={(e) => setDepartureTime(e.target.value)}
                      className="input-premium"
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="btn-primary w-full text-lg py-4 animate-pop-in" style={{ animationDelay: '0.5s' }}>
                  <Search className="w-5 h-5" />
                  Search Parking Spots
                </button>
              </div>
            </form>

            {/* Popular Locations */}

          </div>
        </section>
      </main>

      <Footer />

      {/* Place Name Filter Modal */}
      {showFilterModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-background/80 backdrop-blur-sm pt-24">
          <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in relative">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="font-display font-semibold text-lg">Select Location</h3>
              <button onClick={() => setShowFilterModal(false)} className="p-2 hover:bg-secondary rounded-lg">
                <X className="w-5 h-5 text-muted-foreground" />
              </button>
            </div>
            <div className="p-4 max-h-[60vh] overflow-y-auto space-y-2">
              {availablePlaces.map(place => (
                <button
                  key={place}
                  onClick={() => handlePlaceSelect(place)}
                  className="w-full text-left px-4 py-3 rounded-xl hover:bg-secondary/50 transition-colors flex items-center gap-3 group"
                >
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <span className="font-medium">{place}</span>
                </button>
              ))}
              {availablePlaces.length === 0 && (
                <p className="text-center text-muted-foreground py-8">No specific places found</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
