// Dummy data for parking locations
export interface ParkingLocation {
  id: string;
  name: string;
  address: string;
  pricePerHour: number;
  totalSlots: number;
  availableSlots: number;
  image: string;
  rating: number;
  distance: string;
  lat: number;
  lng: number;
  placeName?: string;
}

export interface Booking {
  id: string;
  locationId: string;
  locationName: string;
  address: string;
  carNumber: string;
  userName?: string;
  email: string;
  entranceDate: string;
  entranceTime: string;
  exitDate: string;
  exitTime: string;
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

export const parkingLocations: ParkingLocation[] = [
  {
    id: '1',
    name: 'Central City Parking',
    address: '123 Main Street, Downtown, New York',
    pricePerHour: 5,
    totalSlots: 200,
    availableSlots: 45,
    image: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=800',
    rating: 4.8,
    distance: '0.5 km',
    lat: 40.7580,
    lng: -73.9855,
  },
  {
    id: '2',
    name: 'Metro Mall Parking',
    address: '456 Commerce Ave, Shopping District, New York',
    pricePerHour: 4,
    totalSlots: 350,
    availableSlots: 120,
    image: 'https://images.unsplash.com/photo-1573348722427-f1d6819fdf98?w=800',
    rating: 4.5,
    distance: '1.2 km',
    lat: 40.7484,
    lng: -73.9857,
  },
  {
    id: '3',
    name: 'Airport Premium Parking',
    address: '789 Airport Road, Terminal 1, JFK',
    pricePerHour: 8,
    totalSlots: 500,
    availableSlots: 230,
    image: 'https://images.unsplash.com/photo-1590674899484-d5640e854abe?w=800',
    rating: 4.9,
    distance: '5.8 km',
    lat: 40.6413,
    lng: -73.7781,
  },
  {
    id: '4',
    name: 'Tech Park Underground',
    address: '101 Innovation Drive, Tech Hub, Brooklyn',
    pricePerHour: 6,
    totalSlots: 180,
    availableSlots: 32,
    image: 'https://images.unsplash.com/photo-1621929747188-0b4dc28498d2?w=800',
    rating: 4.7,
    distance: '2.3 km',
    lat: 40.6892,
    lng: -73.9442,
  },
  {
    id: '5',
    name: 'Stadium Multi-Level',
    address: '202 Sports Complex, East Side, Queens',
    pricePerHour: 3,
    totalSlots: 800,
    availableSlots: 450,
    image: 'https://images.unsplash.com/photo-1470224114660-3f6686c562eb?w=800',
    rating: 4.3,
    distance: '3.1 km',
    lat: 40.7571,
    lng: -73.8458,
  },
  {
    id: '6',
    name: 'Riverside Secure Parking',
    address: '303 Waterfront Blvd, Marina Area, Manhattan',
    pricePerHour: 7,
    totalSlots: 150,
    availableSlots: 28,
    image: 'https://images.unsplash.com/photo-1486006920555-c77dcf18193c?w=800',
    rating: 4.6,
    distance: '1.8 km',
    lat: 40.7794,
    lng: -73.9632,
  },
];

export const sampleBookings: Booking[] = [
  {
    id: 'BK001',
    locationId: '1',
    locationName: 'Central City Parking',
    address: '123 Main Street, Downtown',
    carNumber: 'ABC-1234',
    email: 'john@example.com',
    entranceDate: '2024-01-15',
    entranceTime: '09:00',
    exitDate: '2024-01-15',
    exitTime: '17:00',
    totalAmount: 40,
    status: 'confirmed',
    createdAt: '2024-01-14T10:30:00Z',
  },
  {
    id: 'BK002',
    locationId: '2',
    locationName: 'Metro Mall Parking',
    address: '456 Commerce Ave, Shopping District',
    carNumber: 'XYZ-5678',
    email: 'jane@example.com',
    entranceDate: '2024-01-15',
    entranceTime: '11:00',
    exitDate: '2024-01-15',
    exitTime: '15:00',
    totalAmount: 16,
    status: 'completed',
    createdAt: '2024-01-14T14:20:00Z',
  },
  {
    id: 'BK003',
    locationId: '3',
    locationName: 'Airport Premium Parking',
    address: '789 Airport Road, Terminal 1',
    carNumber: 'DEF-9012',
    email: 'bob@example.com',
    entranceDate: '2024-01-16',
    entranceTime: '06:00',
    exitDate: '2024-01-18',
    exitTime: '22:00',
    totalAmount: 512,
    status: 'pending',
    createdAt: '2024-01-15T08:45:00Z',
  },
];

export const revenueData = {
  today: 2450,
  thisWeek: 15680,
  thisMonth: 67890,
  total: 458920,
  chartData: [
    { month: 'Jan', revenue: 45000 },
    { month: 'Feb', revenue: 52000 },
    { month: 'Mar', revenue: 48000 },
    { month: 'Apr', revenue: 61000 },
    { month: 'May', revenue: 55000 },
    { month: 'Jun', revenue: 67000 },
  ],
};
