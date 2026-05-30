import { Calendar, Search, Filter } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export default function AdminBookings() {
  const { bookings } = useApp();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-500/10 text-green-600';
      case 'pending':
        return 'bg-yellow-500/10 text-yellow-600';
      case 'completed':
        return 'bg-blue-500/10 text-blue-600';
      case 'cancelled':
        return 'bg-red-500/10 text-red-600';
      default:
        return 'bg-gray-500/10 text-gray-600';
    }
  };

  return (
    <div className="p-6 md:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold">Bookings</h1>
          <p className="text-muted-foreground">View and manage all parking reservations</p>
        </div>
        {/* <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search bookings..."
              className="input-premium pl-10 w-64"
            />
          </div>
          <button className="btn-outline">
            <Filter className="w-4 h-4" />
            Filter
          </button>
        </div> */}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="glass-card p-4 text-center">
          <p className="text-2xl font-bold">{bookings.length}</p>
          <p className="text-sm text-muted-foreground">Total Bookings</p>
        </div>
        <div className="glass-card p-4 text-center">
          <p className="text-2xl font-bold text-green-500">
            {bookings.filter((b) => b.status === 'confirmed').length}
          </p>
          <p className="text-sm text-muted-foreground">Confirmed</p>
        </div>
        <div className="glass-card p-4 text-center">
          <p className="text-2xl font-bold text-yellow-500">
            {bookings.filter((b) => b.status === 'pending').length}
          </p>
          <p className="text-sm text-muted-foreground">Pending</p>
        </div>
        <div className="glass-card p-4 text-center">
          <p className="text-2xl font-bold text-blue-500">
            {bookings.filter((b) => b.status === 'completed').length}
          </p>
          <p className="text-sm text-muted-foreground">Completed</p>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-secondary">
                <th className="text-left py-4 px-6 font-medium text-muted-foreground">Booking ID</th>
                <th className="text-left py-4 px-6 font-medium text-muted-foreground">Location</th>
                <th className="text-left py-4 px-6 font-medium text-muted-foreground">User</th>
                <th className="text-left py-4 px-6 font-medium text-muted-foreground">Vehicle</th>
                <th className="text-left py-4 px-6 font-medium text-muted-foreground">Date & Time</th>
                <th className="text-left py-4 px-6 font-medium text-muted-foreground">Amount</th>
                <th className="text-left py-4 px-6 font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id} className="border-t border-border hover:bg-secondary/50 transition-colors">
                  <td className="py-4 px-6">
                    <span className="font-mono text-sm">{booking.id}</span>
                  </td>
                  <td className="py-4 px-6">
                    <div>
                      <p className="font-medium">{booking.locationName}</p>
                      <p className="text-sm text-muted-foreground truncate max-w-48">
                        {booking.address}
                      </p>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div>
                      <p className="font-medium">{booking.userName || 'Unknown'}</p>
                      <p className="text-xs text-muted-foreground">{booking.email}</p>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className="font-mono bg-secondary px-2 py-1 rounded">
                      {booking.carNumber}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm">{booking.entranceDate}</p>
                        <p className="text-xs text-muted-foreground">
                          {booking.entranceTime} - {booking.exitTime}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className="font-semibold text-primary">₹{booking.totalAmount}</span>
                  </td>
                  <td className="py-4 px-6">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(
                        booking.status
                      )}`}
                    >
                      {booking.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between p-4 border-t border-border">
          <p className="text-sm text-muted-foreground">
            Showing {bookings.length} bookings
          </p>
          <div className="flex items-center gap-2">
            <button className="px-4 py-2 text-sm bg-secondary rounded-lg hover:bg-secondary/80 transition-colors">
              Previous
            </button>
            <button className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg">
              1
            </button>
            <button className="px-4 py-2 text-sm bg-secondary rounded-lg hover:bg-secondary/80 transition-colors">
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
