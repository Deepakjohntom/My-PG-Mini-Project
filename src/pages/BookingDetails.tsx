import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Clock, Car, ArrowRight } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { useApp } from '@/context/AppContext';
import { LicensePlateCapture } from '@/components/LicensePlateCapture';

export default function BookingDetails() {
  const navigate = useNavigate();
  const { currentBooking, setCurrentBooking, bookings } = useApp();
  const [carNumber, setCarNumber] = useState('');

  if (!currentBooking.location) {
    navigate('/search');
    return null;
  }

  const handleProceed = (e: React.FormEvent) => {
    e.preventDefault();

    // Check if the same car number has already booked the same location on the same date
    const arrivalDate = currentBooking.searchParams?.arrivalDate;
    const locationId = currentBooking.location.id;
    const formattedCarNumber = carNumber.toUpperCase();

    const existingBooking = bookings.find(b => 
      b.carNumber === formattedCarNumber && 
      b.locationId === locationId && 
      b.entranceDate === arrivalDate &&
      b.status !== 'cancelled'
    );

    if (existingBooking) {
      alert("You have already booked a slot at this location for this date.");
      return;
    }

    setCurrentBooking({ ...currentBooking, carNumber: formattedCarNumber });
    navigate('/payment');
  };

  return (
    <div className="min-h-screen flex flex-col animate-pop-in">
      <Navbar />

      <main className="flex-1 pt-20">
        <section className="section-padding">
          <div className="container-tight max-w-2xl">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
                Booking Details
              </h1>
              <p className="text-muted-foreground">
                Review your parking reservation details
              </p>
            </div>

            {/* Booking Card */}
            <div className="glass-card p-6 md:p-8 mb-6">
              {/* Location */}
              <div className="flex items-start gap-4 mb-6 pb-6 border-b border-border">
                <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0">
                  <img
                    src={currentBooking.location.image}
                    alt={currentBooking.location.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h2 className="font-display font-semibold text-xl">
                    {currentBooking.location.name}
                  </h2>
                  <div className="flex items-center gap-1 text-muted-foreground text-sm mt-1">
                    <MapPin className="w-4 h-4" />
                    <span>{currentBooking.location.address}</span>
                  </div>
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-secondary rounded-xl p-4">
                  <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                    <Calendar className="w-4 h-4" />
                    <span>Entrance</span>
                  </div>
                  <p className="font-semibold">{currentBooking.searchParams?.arrivalDate}</p>
                  <p className="text-sm text-muted-foreground">{currentBooking.searchParams?.arrivalTime}</p>
                </div>
                <div className="bg-secondary rounded-xl p-4">
                  <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1">
                    <Clock className="w-4 h-4" />
                    <span>Exit</span>
                  </div>
                  <p className="font-semibold">{currentBooking.searchParams?.arrivalDate}</p>
                  <p className="text-sm text-muted-foreground">{currentBooking.searchParams?.departureTime}</p>
                </div>
              </div>

              {/* Total */}
              <div className="bg-primary/10 rounded-xl p-4 mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Amount</p>
                    <p className="text-sm text-muted-foreground">
                      {currentBooking.totalHours} hrs × ₹{currentBooking.location.pricePerHour}/hr
                    </p>
                  </div>
                  <p className="text-3xl font-bold text-primary">
                    ₹{currentBooking.totalAmount.toFixed(2)}
                  </p>
                </div>
              </div>

              {/* License Plate Capture */}
              <div className="mb-6 p-4 bg-secondary/50 rounded-xl">
                <LicensePlateCapture onPlateDetected={(plate) => setCarNumber(plate)} />
              </div>

              {/* Car Number Input */}
              <form onSubmit={handleProceed}>
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-2">
                    <Car className="inline-block w-4 h-4 mr-1" />
                    Car Number Plate
                  </label>
                  <input
                    type="text"
                    value={carNumber}
                    onChange={(e) => setCarNumber(e.target.value.toUpperCase())}
                    placeholder="e.g., ABC-1234"
                    className="input-premium uppercase"
                    required
                  />
                </div>

                <button type="submit" className="btn-primary w-full text-lg py-4">
                  Proceed to Payment
                  <ArrowRight className="w-5 h-5" />
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
