import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { ParkingLocation, Booking, parkingLocations as initialLocations, sampleBookings } from '@/data/parkingData';
import api from '@/api/axios';

export type VehicleType = 'car' | 'bike' | 'truck';

export const vehiclePriceMultipliers: Record<VehicleType, number> = {
  bike: 0.5,
  car: 1,
  truck: 1.5,
};

interface SearchParams {
  location: string;
  placeName?: string;
  arrivalDate: string;
  arrivalTime: string;
  departureTime: string;
  coords?: { lat: number; lng: number };
  vehicleType: VehicleType;
}

interface BookingDetails {
  location: ParkingLocation | null;
  searchParams: SearchParams | null;
  carNumber: string;
  email: string;
  totalHours: number;
  totalAmount: number;
}

interface User {
  name?: string;
  email: string;
  role: 'user' | 'admin';
}

interface AppContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  parkingLocations: ParkingLocation[];
  setParkingLocations: React.Dispatch<React.SetStateAction<ParkingLocation[]>>;
  bookings: Booking[];
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  currentBooking: BookingDetails;
  setCurrentBooking: React.Dispatch<React.SetStateAction<BookingDetails>>;
  searchParams: SearchParams;
  setSearchParams: React.Dispatch<React.SetStateAction<SearchParams>>;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

const defaultSearchParams: SearchParams = {
  location: '',
  placeName: '',
  arrivalDate: '',
  arrivalTime: '',
  departureTime: '',
  vehicleType: 'car',
};

const defaultBookingDetails: BookingDetails = {
  location: null,
  searchParams: null,
  carNumber: '',
  email: '',
  totalHours: 0,
  totalAmount: 0,
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const role = localStorage.getItem("role");
    // If we have a role but no email, we should ideally have stored the email too.
    // For now, we'll return a shell user if role exists, or null.
    return role ? { email: "user@parkeasy.com", role: role as 'user' | 'admin' } : null;
  });
  const [parkingLocations, setParkingLocations] = useState<ParkingLocation[]>(initialLocations);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [currentBooking, setCurrentBooking] = useState<BookingDetails>(defaultBookingDetails);
  const [searchParams, setSearchParams] = useState<SearchParams>(defaultSearchParams);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const savedTheme = localStorage.getItem("theme");
    return (savedTheme as 'light' | 'dark') || 'light';
  });

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Apply theme to document
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Fetch Bookings
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await api.get("/admin/bookings");
        const mappedBookings: Booking[] = res.data.map((b: any) => ({
          id: b.id,
          locationId: b.location_id.toString(),
          locationName: b.location_name || 'Unknown Location',
          address: b.address || '',
          carNumber: b.car_number,
          userName: b.user_name, // Mapping user_name from DB
          email: '', // Email not currently in bookings table, can leave empty or remove if not needed
          entranceDate: b.entrance_time.split(' ')[0] || '',
          entranceTime: b.entrance_time.split(' ')[1] || '',
          exitDate: b.exit_time.split(' ')[0] || '',
          exitTime: b.exit_time.split(' ')[1] || '',
          totalAmount: b.amount,
          status: b.status as any,
          createdAt: b.created_at
        }));
        setBookings(mappedBookings);
      } catch (error) {
        console.error("Failed to fetch bookings", error);
      }
    };
    fetchBookings();
    // Poll every 10 seconds
    const interval = setInterval(fetchBookings, 10000);
    return () => clearInterval(interval);
  }, []);

  // Fetch Locations (Real-time availability)
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const res = await api.get("/locations");
        const mappedLocations: ParkingLocation[] = res.data.map((loc: any) => ({
          id: loc.id.toString(),
          name: loc.name,
          placeName: loc.place_name,
          address: loc.address,
          image: loc.image,
          pricePerHour: loc.price_per_hour,
          totalSlots: loc.total_slots,
          availableSlots: loc.available_slots,
          coords: { lat: 0, lng: 0 } // Coords not in DB yet, keeping default
        }));
        setParkingLocations(mappedLocations);
      } catch (error) {
        console.error("Failed to fetch locations", error);
      }
    };
    fetchLocations();
    const interval = setInterval(fetchLocations, 10000);
    return () => clearInterval(interval);
  }, []);

  const value = {
    user,
    setUser,
    parkingLocations,
    setParkingLocations,
    bookings,
    setBookings,
    currentBooking,
    setCurrentBooking,
    searchParams,
    setSearchParams,
    theme,
    toggleTheme,
  };

  return (
    <AppContext.Provider
      value={value}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
