import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Star, Car, Clock, ArrowRight, Navigation, Map, List, Bike, Truck } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import ParkingMap from '@/components/ParkingMap';
import { useApp } from '@/context/AppContext';
import { ParkingLocation } from '@/data/parkingData';
import { vehiclePriceMultipliers } from '@/context/AppContext';
import api from '@/api/axios';

export default function ParkingList() {
  const navigate = useNavigate();
  const { parkingLocations, searchParams, setCurrentBooking } = useApp();
  const [selectedLocation, setSelectedLocation] = useState<ParkingLocation | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);

  const [locations, setLocations] = useState<ParkingLocation[]>([]);

  // Calculate hours and total with vehicle multiplier
  const calculateTotal = (location: ParkingLocation) => {
    if (!searchParams.arrivalTime || !searchParams.departureTime) return 0;

    const [startHour, startMin] = searchParams.arrivalTime.split(':').map(Number);
    const [endHour, endMin] = searchParams.departureTime.split(':').map(Number);

    let start = startHour + startMin / 60;
    let end = endHour + endMin / 60;

    // Handle overnight parking (e.g. 23:00 to 01:00)
    if (end < start) {
      end += 24;
    }

    let hours = end - start;
    if (hours === 0) return 0; // Avoid 0 cost for same time

    // Minimum 1 hour charge
    hours = Math.max(1, Math.ceil(hours));

    const multiplier = vehiclePriceMultipliers[searchParams.vehicleType] || 1;
    return parseFloat((hours * location.pricePerHour * multiplier).toFixed(2));
  };

  // Fetch locations from Backend
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const res = await api.get("/locations");
        // Map backend snake_case to frontend camelCase
        const mappedLocations = res.data.map((loc: any) => ({
          id: loc.id.toString(), // Convert to string for interface
          name: loc.name,
          address: loc.address,
          pricePerHour: loc.price_per_hour,
          totalSlots: loc.total_slots,
          availableSlots: loc.available_slots,
          // Use backend image if available, else a placeholder
          image: loc.image ? `http://localhost:8000/uploads/${loc.image}` : 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?q=80&w=2670&auto=format&fit=crop',
          rating: 4.5, // Default rating
          distance: '1.2 km', // Default/Calculated distance
          lat: loc.cords_lat || 40.7128 + (parseInt(loc.id) * 0.002),
          lng: loc.cords_lng || -74.006 + (parseInt(loc.id) * 0.002),
          placeName: loc.place_name,
        }));
        setLocations(mappedLocations);
      } catch (error) {
        console.error("Failed to fetch locations", error);
      }
    };
    fetchLocations();
    const interval = setInterval(fetchLocations, 5000); // 5 sec live update
    return () => clearInterval(interval);
  }, []);

  // Get user's current location
  useEffect(() => {
    // Check if we have coords from search
    // Always try to get current location first
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserCoords({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.log('Geolocation not available:', error);
          // Fallback to search params or default
          if ((searchParams as any)?.coords) {
            setUserCoords((searchParams as any).coords);
          } else {
            // Default to 352 Bowery, New York (User Request)
            setUserCoords({ lat: 40.7269, lng: -73.9922 });
          }
        }
      );
    } else {
      // Fallback if geolocation not supported
      if ((searchParams as any)?.coords) {
        setUserCoords((searchParams as any).coords);
      } else {
        setUserCoords({ lat: 40.7269, lng: -73.9922 });
      }
    }
  }, [searchParams]);

  // Sync selectedLocation with latest locations data to show real-time slot updates in sidebar
  useEffect(() => {
    if (selectedLocation) {
      const updatedLoc = locations.find((l) => l.id === selectedLocation.id);
      if (updatedLoc) {
        setSelectedLocation(updatedLoc);
      }
    }
  }, [locations]);

  // Get vehicle icon
  const getVehicleIcon = () => {
    switch (searchParams.vehicleType) {
      case 'bike': return <Bike className="w-4 h-4" />;
      case 'truck': return <Truck className="w-4 h-4" />;
      default: return <Car className="w-4 h-4" />;
    }
  };

  // Calculate price per hour with vehicle multiplier
  const getAdjustedPrice = (basePrice: number) => {
    const multiplier = vehiclePriceMultipliers[searchParams.vehicleType] || 1;
    return (basePrice * multiplier).toFixed(2);
  };

  const handleSelectLocation = (location: ParkingLocation) => {
    setSelectedLocation(location);
  };

  const handleBookNow = () => {
    if (!selectedLocation) return;

    const arrival = new Date(`2024-01-01 ${searchParams.arrivalTime}`);
    const departure = new Date(`2024-01-01 ${searchParams.departureTime}`);
    let hours = (departure.getTime() - arrival.getTime()) / (1000 * 60 * 60);
    if (hours < 0) hours += 24;

    setCurrentBooking({
      location: {
        ...selectedLocation,
        availableSlots: selectedLocation.availableSlots - 1,
      },
      searchParams,
      carNumber: '',
      email: '',
      totalHours: Math.ceil(hours),
      totalAmount: calculateTotal(selectedLocation),
    });

    navigate('/booking');
  };

  // const handleGetDirections = (location: ParkingLocation) => {
  //   const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${location.lat},${location.lng}`;
  //   window.open(mapsUrl, '_blank');
  // };

  // Calculate distance from user
  const calculateDistance = (location: ParkingLocation) => {
    if (!userCoords) return location.distance;
    const R = 6371; // Earth's radius in km
    const dLat = (location.lat - userCoords.lat) * (Math.PI / 180);
    const dLng = (location.lng - userCoords.lng) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(userCoords.lat * (Math.PI / 180)) *
      Math.cos(location.lat * (Math.PI / 180)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return `${distance.toFixed(1)} km`;
  };

  // Filter and Sort by distance
  const sortedLocations = [...locations]
    .filter(loc => {
      // If placeName filter is set, only show matching locations
      if (searchParams.placeName) {
        return loc.placeName === searchParams.placeName;
      }
      return true;
    })
    .sort((a, b) => {
      const distA = parseFloat(calculateDistance(a));
      const distB = parseFloat(calculateDistance(b));
      return distA - distB;
    });

  return (
    <div className="min-h-screen flex flex-col animate-pop-in">
      <Navbar />

      <main className="flex-1 pt-20">
        <section className="section-padding">
          <div className="container-wide">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div>
                <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
                  Available <span className="gradient-text">Parking Spots</span>
                </h1>
                <p className="text-muted-foreground">
                  {searchParams.location && `Near ${searchParams.location} • `}
                  {searchParams.arrivalDate && `${searchParams.arrivalDate} • `}
                  {searchParams.arrivalTime && `${searchParams.arrivalTime} - ${searchParams.departureTime}`}
                  {searchParams.vehicleType && (
                    <span className="inline-flex items-center gap-1 ml-2 px-2 py-0.5 bg-primary/10 rounded-full text-primary text-sm">
                      {getVehicleIcon()}
                      {searchParams.vehicleType.charAt(0).toUpperCase() + searchParams.vehicleType.slice(1)}
                    </span>
                  )}
                </p>
              </div>

              {/* View Toggle */}
              <div className="flex items-center gap-2 bg-secondary/50 p-1 rounded-xl">
                <button
                  onClick={() => setViewMode('list')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${viewMode === 'list'
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-secondary'
                    }`}
                >
                  <List className="w-4 h-4" />
                  List
                </button>
                {/* <button
                  onClick={() => setViewMode('map')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${viewMode === 'map'
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-secondary'
                    }`}
                >
                  <Map className="w-4 h-4" />
                  Map
                </button> */}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2">
                {viewMode === 'map' ? (
                  <ParkingMap
                    locations={sortedLocations}
                    selectedLocation={selectedLocation}
                    onSelectLocation={handleSelectLocation}
                    userCoords={userCoords}
                    className="h-[500px] md:h-[600px]"
                  />
                ) : (
                  <div className="space-y-4">
                    {sortedLocations.map((location) => (
                      <div
                        key={location.id}
                        onClick={() => handleSelectLocation(location)}
                        className={`glass-card-hover p-4 cursor-pointer ${selectedLocation?.id === location.id
                          ? 'ring-2 ring-primary'
                          : ''
                          }`}
                      >
                        <div className="flex gap-4">
                          {/* Image */}
                          <div className="w-32 h-24 md:w-40 md:h-28 rounded-xl overflow-hidden flex-shrink-0">
                            <img
                              src={location.image}
                              alt={location.name}
                              className="w-full h-full object-cover"
                            />
                          </div>

                          {/* Details */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <h3 className="font-display font-semibold text-lg truncate pr-2">
                                  {location.name}
                                </h3>
                                <div className="flex items-center gap-1 text-muted-foreground text-sm mt-1">
                                  <MapPin className="w-4 h-4 flex-shrink-0" />
                                  <span className="truncate">{location.address}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 bg-primary/10 px-2 py-1 rounded-lg flex-shrink-0">
                                <Star className="w-4 h-4 text-primary fill-primary" />
                                <span className="text-sm font-medium">{location.rating}</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-4 mt-3">
                              <div className="text-sm space-y-1">
                                <div className="flex items-center gap-1 text-muted-foreground">
                                  <Car className="w-4 h-4" />
                                  <span>Total: {location.totalSlots}</span>
                                </div>
                                <div className="flex items-center gap-1 font-semibold text-green-600">
                                  <Car className="w-4 h-4" />
                                  <span>Free: {location.availableSlots}</span>
                                </div>
                              </div>
                              {/* <div className="flex items-center gap-1 text-sm">
                                <Clock className="w-4 h-4 text-muted-foreground" />
                                <span>{calculateDistance(location)}</span>
                              </div> */}
                              {/* <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleGetDirections(location);
                                }}
                                className="flex items-center gap-1 text-sm text-primary hover:underline"
                              >
                                <Navigation className="w-4 h-4" />
                                <span>Directions</span>
                              </button> */}
                              <div className="ml-auto text-right">
                                <span className="text-2xl font-bold text-primary">
                                  ₹{getAdjustedPrice(location.pricePerHour)}
                                </span>
                                <span className="text-muted-foreground text-sm">/hr</span>
                                {searchParams.vehicleType !== 'car' && (
                                  <div className="text-xs text-muted-foreground">
                                    for {searchParams.vehicleType}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Sidebar - Booking Summary */}
              <div className="lg:col-span-1">
                <div className="glass-card p-6 sticky top-24">
                  <h2 className="font-display font-semibold text-xl mb-4">Booking Summary</h2>

                  {selectedLocation ? (
                    <div className="space-y-4">
                      <div className="rounded-xl overflow-hidden">
                        <img
                          src={selectedLocation.image}
                          alt={selectedLocation.name}
                          className="w-full h-32 object-cover"
                        />
                      </div>

                      {/* <div>
                        <h3 className="font-semibold">{selectedLocation.name}</h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                          <MapPin className="w-4 h-4" />
                          {selectedLocation.address}
                        </p>
                      </div> */}

                      <div className="border-t border-border pt-4 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Date</span>
                          <span>{searchParams.arrivalDate || 'Not set'}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Time</span>
                          <span>{searchParams.arrivalTime} - {searchParams.departureTime}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Vehicle Type</span>
                          <span className="flex items-center gap-1 capitalize">
                            {getVehicleIcon()}
                            {searchParams.vehicleType}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Rate</span>
                          <span>₹{getAdjustedPrice(selectedLocation.pricePerHour)}/hour</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          {/* <span className="text-muted-foreground">Distance</span>
                          <span>{calculateDistance(selectedLocation)}</span> */}
                        </div>
                      </div>

                      <div className="border-t border-border pt-4">
                        <div className="flex justify-between items-center">
                          <span className="font-semibold">Total</span>
                          <span className="text-2xl font-bold text-primary">
                            ₹{calculateTotal(selectedLocation)}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        {/* <button
                          onClick={() => handleGetDirections(selectedLocation)}
                          className="btn-secondary flex-1"
                        >
                          <Navigation className="w-4 h-4" />
                          Directions
                        </button> */}
                        <button onClick={handleBookNow} className="btn-primary flex-1">
                          Book Now
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Map className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                      <p className="text-muted-foreground">
                        Select a parking location to see details and book
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
