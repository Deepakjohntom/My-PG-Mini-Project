import { useNavigate } from 'react-router-dom';
import { CheckCircle, MapPin, Calendar, Clock, Car, Download } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { useApp } from '@/context/AppContext';

export default function Confirmation() {
  const navigate = useNavigate();
  const { currentBooking } = useApp();

  if (!currentBooking.location) {
    navigate('/search');
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col animate-pop-in">
      <Navbar />

      <main className="flex-1 pt-20">
        <section className="section-padding">
          <div className="container-tight max-w-xl">
            {/* Success Icon */}
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
                Booking Confirmed!
              </h1>
              <p className="text-muted-foreground">
                Thank you for choosing ParkEasy
              </p>
            </div>

            {/* Confirmation Card */}
            <div className="glass-card p-6 md:p-8">
              {/* Location */}
              <div className="flex items-start gap-4 mb-6 pb-6 border-b border-border">
                <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
                  <img
                    src={currentBooking.location.image}
                    alt={currentBooking.location.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h2 className="font-display font-semibold text-lg">
                    {currentBooking.location.name}
                  </h2>
                  <div className="flex items-center gap-1 text-muted-foreground text-sm mt-1">
                    <MapPin className="w-4 h-4" />
                    <span>{currentBooking.location.address}</span>
                  </div>
                </div>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-secondary rounded-xl p-4">
                  <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                    <Calendar className="w-4 h-4" />
                    <span>Date</span>
                  </div>
                  <p className="font-semibold">{currentBooking.searchParams?.arrivalDate}</p>
                </div>
                <div className="bg-secondary rounded-xl p-4">
                  <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                    <Clock className="w-4 h-4" />
                    <span>Time</span>
                  </div>
                  <p className="font-semibold">
                    {currentBooking.searchParams?.arrivalTime} - {currentBooking.searchParams?.departureTime}
                  </p>
                </div>
                <div className="bg-secondary rounded-xl p-4">
                  <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                    <Car className="w-4 h-4" />
                    <span>Vehicle</span>
                  </div>
                  <p className="font-semibold">{currentBooking.carNumber}</p>
                </div>
                <div className="bg-primary/10 rounded-xl p-4">
                  <div className="text-muted-foreground text-sm mb-1">Amount Paid</div>
                  <p className="font-bold text-primary text-xl">₹{currentBooking.totalAmount}</p>
                </div>
              </div>

              {/* Warning Note */}
              <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-800 dark:text-amber-500 rounded-xl p-4 mb-6 flex items-start gap-3">
                <Clock className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <p className="text-sm font-medium">
                  Please reach the location with in 1 hour, or else your slot will be cancelled.
                </p>
              </div>

              {/* Actions */}
              <div className="space-y-3">
                {/* <button className="btn-primary w-full">
                  <Download className="w-5 h-5" />
                  Download Receipt
                </button> */}
                <button
                  onClick={() => navigate('/search')}
                  className="btn-outline w-full"
                >
                  Book Another Spot
                </button>
              </div>
            </div>

            {/* Note */}
            <div className="text-center mt-6 text-sm text-muted-foreground">
              <p>A confirmation email has been sent to</p>
              <p className="font-medium text-foreground">{currentBooking.email}</p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
