import { MapPin, Calendar, Car, TrendingUp, Users, DollarSign } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useState } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function AdminDashboard() {
  const { parkingLocations, bookings } = useApp();
  const [selectedLocationId, setSelectedLocationId] = useState<string>("all");

  const filteredLocations = selectedLocationId === "all"
    ? parkingLocations
    : parkingLocations.filter(loc => loc.id === selectedLocationId);

  const filteredBookings = selectedLocationId === "all"
    ? bookings
    : bookings.filter(b => b.locationId === selectedLocationId);

  const totalSlots = filteredLocations.reduce((acc, loc) => acc + loc.totalSlots, 0);
  const availableSlots = filteredLocations.reduce((acc, loc) => acc + loc.availableSlots, 0);
  const occupancyRate = totalSlots > 0 ? Math.round(((totalSlots - availableSlots) / totalSlots) * 100) : 0;

  // Calculate Monthly Profit
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const monthlyProfit = filteredBookings
    .filter(booking => {
      const bookingDate = new Date(booking.entranceDate);
      return (
        booking.status === 'confirmed' &&
        bookingDate.getMonth() === currentMonth &&
        bookingDate.getFullYear() === currentYear
      );
    })
    .reduce((acc, booking) => acc + booking.totalAmount, 0);

  const stats = [
    {
      icon: MapPin,
      label: selectedLocationId === "all" ? 'Total Locations' : 'Location Status',
      value: selectedLocationId === "all" ? parkingLocations.length : 'Active',
      change: selectedLocationId === "all" ? '+2 this month' : 'Operational',
      color: 'bg-blue-500/10 text-blue-500',
    },
    {
      icon: Calendar,
      label: 'Filtered Bookings',
      value: filteredBookings.length,
      change: 'Recent activity',
      color: 'bg-purple-500/10 text-purple-500',
    },
    {
      icon: Car,
      label: 'Available Slots',
      value: availableSlots,
      change: `${occupancyRate}% occupied`,
      color: 'bg-primary/10 text-primary',
    },
    {
      icon: DollarSign,
      label: 'Monthly Profit',
      value: `₹${monthlyProfit.toLocaleString()}`,
      change: 'Confirmed bookings',
      color: 'bg-green-500/10 text-green-500',
    },
  ];

  return (
    <div className="p-6 md:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here's your parking overview.</p>
        </div>

        <div className="w-full md:w-64">
          <Select value={selectedLocationId} onValueChange={setSelectedLocationId}>
            <SelectTrigger className="w-full bg-card">
              <SelectValue placeholder="Select Location" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Locations</SelectItem>
              {parkingLocations.map((loc) => (
                <SelectItem key={loc.id} value={loc.id}>
                  {loc.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div key={index} className="glass-card p-6">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-2xl font-bold mb-1">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="text-xs text-muted-foreground mt-2">{stat.change}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Revenue Chart */}
        {/* <div className="glass-card p-6">
          <h3 className="font-display font-semibold text-lg mb-4">Revenue Overview</h3>
          <div className="h-64 flex items-end justify-between gap-2">
            {revenueData.chartData.map((data, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div
                  className="w-full bg-primary rounded-t-lg transition-all hover:bg-primary/80"
                  style={{ height: `${(data.revenue / 70000) * 100}%` }}
                />
                <span className="text-xs text-muted-foreground mt-2">{data.month}</span>
              </div>
            ))}
          </div>
        </div> */}

        {/* Quick Stats */}
        {/* <div className="glass-card p-6">
          <h3 className="font-display font-semibold text-lg mb-4">Quick Stats</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-secondary rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Today's Revenue</p>
                  <p className="text-sm text-muted-foreground">Last updated just now</p>
                </div>
              </div>
              <p className="text-xl font-bold text-primary">₹{revenueData.today}</p>
            </div>
            <div className="flex items-center justify-between p-4 bg-secondary rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <p className="font-medium">Active Users</p>
                  <p className="text-sm text-muted-foreground">Currently parked</p>
                </div>
              </div>
              <p className="text-xl font-bold">{totalSlots - availableSlots}</p>
            </div>
            <div className="flex items-center justify-between p-4 bg-secondary rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                  <Car className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <p className="font-medium">Occupancy Rate</p>
                  <p className="text-sm text-muted-foreground">All locations</p>
                </div>
              </div>
              <p className="text-xl font-bold">{occupancyRate}%</p>
            </div>
          </div>
        </div> */}
      </div>

      {/* Recent Bookings */}
      <div className="glass-card p-6">
        <h3 className="font-display font-semibold text-lg mb-4">Recent Bookings</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">ID</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Location</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Date & Time</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">User</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Vehicle</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Amount</th>
                <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.slice(0, 5).map((booking) => (
                <tr key={booking.id} className="border-b border-border last:border-0">
                  <td className="py-3 px-4 font-mono text-sm">{booking.id}</td>
                  <td className="py-3 px-4">{booking.locationName}</td>
                  <td className="py-3 px-4 text-sm">
                    <div className="font-medium">{booking.entranceDate}</div>
                    <div className="text-muted-foreground text-xs">{booking.entranceTime}</div>
                  </td>
                  <td className="py-3 px-4">{booking.userName || 'Unknown'}</td>
                  <td className="py-3 px-4 font-mono">{booking.carNumber}</td>
                  <td className="py-3 px-4 font-semibold">₹{booking.totalAmount}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${booking.status === 'confirmed'
                        ? 'bg-green-500/10 text-green-600'
                        : booking.status === 'pending'
                          ? 'bg-yellow-500/10 text-yellow-600'
                          : 'bg-gray-500/10 text-gray-600'
                        }`}
                    >
                      {booking.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
