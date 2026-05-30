import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "@/context/AppContext";

// Pages
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import SearchParking from "./pages/SearchParking";
import ParkingList from "./pages/ParkingList";
import BookingDetails from "./pages/BookingDetails";
import Payment from "./pages/Payment";
import Confirmation from "./pages/Confirmation";
import NotFound from "./pages/NotFound";
import UserDashboard from "./pages/UserDashboard"; // Import UserDashboard

// Admin Pages
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminLocations from "./pages/admin/AdminLocations";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminRevenue from "@/pages/admin/AdminRevenue";
import ProtectedRoute from "@/components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AppProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/auth" element={<Auth />} />
            <Route path="/" element={<Landing />} />

            {/* Protected User Routes */}
            <Route path="/dashboard" element={
              <ProtectedRoute role="user">
                <UserDashboard />
              </ProtectedRoute>
            } />

            <Route path="/search" element={
              <ProtectedRoute role="user">
                <SearchParking />
              </ProtectedRoute>
            } />
            <Route path="/parking-list" element={
              <ProtectedRoute role="user">
                <ParkingList />
              </ProtectedRoute>
            } />

            <Route path="/booking" element={<BookingDetails />} />
            <Route path="/payment" element={<Payment />} />
            <Route path="/confirmation" element={<Confirmation />} />

            {/* Admin Routes */}
            <Route path="/admin" element={
              <ProtectedRoute role="admin">
                <AdminLayout />
              </ProtectedRoute>
            }>
              <Route index element={<AdminDashboard />} />
              <Route path="locations" element={<AdminLocations />} />
              <Route path="bookings" element={<AdminBookings />} />
              <Route path="revenue" element={<AdminRevenue />} />
            </Route>

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AppProvider>
  </QueryClientProvider>
);

export default App;
