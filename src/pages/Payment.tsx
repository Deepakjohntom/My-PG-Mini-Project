import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreditCard, Lock, User, Calendar, Globe, ArrowRight, Shield, Clock } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { useApp } from '@/context/AppContext';
import api from '@/api/axios';

export default function Payment() {
  const navigate = useNavigate();
  const { currentBooking, setBookings, bookings } = useApp();
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'netbanking'>('card');
  const [formData, setFormData] = useState({
    cardholderName: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
    region: 'India',
    upiId: '',
    upiName: '',
    bankName: '',
    netbankingName: '',
  });
  const [activeBookingId, setActiveBookingId] = useState<string | null>(null);
  const isCreatingPending = useRef(false);

  // Create pending booking on mount
  useEffect(() => {
    const createPendingBooking = async () => {
      if (!currentBooking.location || isCreatingPending.current || activeBookingId) return;

      isCreatingPending.current = true;
      const bookingId = `BK${Date.now()}`;
      const entry = `${currentBooking.searchParams?.arrivalDate || ''} ${currentBooking.searchParams?.arrivalTime || ''}`;
      const exit = `${currentBooking.searchParams?.arrivalDate || ''} ${currentBooking.searchParams?.departureTime || ''}`;

      const bookingPayload = {
        id: bookingId,
        location_id: parseInt(currentBooking.location.id),
        user_name: 'Payment Pending...', // Placeholder until confirmed
        car_number: currentBooking.carNumber || 'Unknown',
        entrance_time: entry.trim(),
        exit_time: exit.trim(),
        amount: currentBooking.totalAmount,
        status: 'pending'
      };

      try {
        await api.post('/bookings', bookingPayload);
        setActiveBookingId(bookingId);
      } catch (error) {
        console.error("Failed to create pending booking", error);
      } finally {
        isCreatingPending.current = false;
      }
    };

    createPendingBooking();
  }, [currentBooking, activeBookingId]);

  if (!currentBooking.location) {
    navigate('/search');
    return null;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    // Format card number
    if (name === 'cardNumber') {
      const formatted = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
      setFormData({ ...formData, [name]: formatted.slice(0, 19) });
      return;
    }

    // Format expiry
    if (name === 'expiry') {
      const formatted = value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2');
      setFormData({ ...formData, [name]: formatted.slice(0, 5) });
      return;
    }

    // Format CVV
    if (name === 'cvv') {
      setFormData({ ...formData, [name]: value.slice(0, 4) });
      return;
    }

    setFormData({ ...formData, [name]: value });
  };

  // ... (inside component)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentBooking.location) return;

    // Determine user identifier for the booking
    let userName = formData.cardholderName;
    if (paymentMethod === 'upi') userName = formData.upiName || `UPI: ${formData.upiId}`;
    if (paymentMethod === 'netbanking') userName = formData.netbankingName || `Bank: ${formData.bankName.toUpperCase()}`;

    try {
      // Use the existing pending booking ID if available, else create a generic one (fallback)
      const bookingId = activeBookingId || `BK${Date.now()}`;

      if (activeBookingId) {
        // Update the existing pending booking
        await api.patch(`/bookings/${activeBookingId}/confirm`, {
          user_name: userName || 'Customer',
          status: 'confirmed'
        });
      } else {
        // Fallback: Create new if pending failed for some reason
        const entry = `${currentBooking.searchParams?.arrivalDate || ''} ${currentBooking.searchParams?.arrivalTime || ''}`;
        const exit = `${currentBooking.searchParams?.arrivalDate || ''} ${currentBooking.searchParams?.departureTime || ''}`;

        await api.post('/bookings', {
          id: bookingId,
          location_id: parseInt(currentBooking.location.id),
          user_name: userName || 'Customer',
          car_number: currentBooking.carNumber || 'Unknown',
          entrance_time: entry.trim(),
          exit_time: exit.trim(),
          amount: currentBooking.totalAmount,
          status: 'confirmed'
        });
      }

      const newBooking = {
        id: bookingId,
        locationId: currentBooking.location.id,
        locationName: currentBooking.location.name,
        address: currentBooking.location.address,
        carNumber: currentBooking.carNumber || 'Unknown',
        email: currentBooking.email,
        entranceDate: currentBooking.searchParams?.arrivalDate || '',
        entranceTime: currentBooking.searchParams?.arrivalTime || '',
        exitDate: currentBooking.searchParams?.arrivalDate || '',
        exitTime: currentBooking.searchParams?.departureTime || '',
        totalAmount: currentBooking.totalAmount,
        status: 'confirmed' as const,
        createdAt: new Date().toISOString(),
      };

      setBookings([...bookings, newBooking]);
      navigate('/confirmation');
    } catch (error) {
      console.error("Booking failed", error);
      alert("Failed to book slot. Please try again or check availability.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col animate-pop-in">
      <Navbar />

      <main className="flex-1 pt-20">
        <section className="section-padding">
          <div className="container-tight max-w-xl">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
                Secure Payment
              </h1>
              <p className="text-muted-foreground">
                Complete your parking reservation
              </p>
            </div>

            {/* Amount Card */}
            <div className="glass-card p-6 mb-6 text-center">
              <p className="text-sm text-muted-foreground mb-1">Amount to Pay</p>
              <p className="text-4xl font-bold text-primary">
                ₹{currentBooking.totalAmount}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {currentBooking.location.name}
              </p>
            </div>

            {/* Late Fee Warning */}
            <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-800 dark:text-amber-500 rounded-xl p-4 mb-6 flex items-start gap-3">
              <Clock className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p className="text-sm font-medium">
                Note: An additional charge of ₹10 will be applied if you are late.
              </p>
            </div>

            {/* Payment Method Selector */}
            <div className="flex p-1 bg-secondary rounded-xl mb-6">
              {[
                { id: 'card', label: 'Card' },
                { id: 'upi', label: 'UPI' },
                { id: 'netbanking', label: 'Net Banking' }
              ].map((method) => (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setPaymentMethod(method.id as any)}
                  className={`flex-1 py-2.5 rounded-lg font-medium transition-all ${paymentMethod === method.id
                    ? 'bg-background shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                    }`}
                >
                  {method.label}
                </button>
              ))}
            </div>

            {/* Payment Form */}
            <form onSubmit={handleSubmit} className="glass-card p-6 md:p-8">
              <div className="space-y-4">
                {paymentMethod === 'card' && (
                  <div className="space-y-4 animate-fade-in">
                    {/* Cardholder Name */}
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        <User className="inline-block w-4 h-4 mr-1" />
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        name="cardholderName"
                        value={formData.cardholderName}
                        onChange={handleChange}
                        placeholder="John Doe"
                        className="input-premium"
                        required={paymentMethod === 'card'}
                      />
                    </div>

                    {/* Card Number */}
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        <CreditCard className="inline-block w-4 h-4 mr-1" />
                        Card Number
                      </label>
                      <input
                        type="text"
                        name="cardNumber"
                        value={formData.cardNumber}
                        onChange={handleChange}
                        placeholder="1234 5678 9012 3456"
                        className="input-premium"
                        required={paymentMethod === 'card'}
                      />
                    </div>

                    {/* Expiry & CVV */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          <Calendar className="inline-block w-4 h-4 mr-1" />
                          Expiry Date
                        </label>
                        <input
                          type="text"
                          name="expiry"
                          value={formData.expiry}
                          onChange={handleChange}
                          placeholder="MM/YY"
                          className="input-premium"
                          required={paymentMethod === 'card'}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          <Lock className="inline-block w-4 h-4 mr-1" />
                          CVV
                        </label>
                        <input
                          type="text"
                          name="cvv"
                          value={formData.cvv}
                          onChange={handleChange}
                          placeholder="123"
                          className="input-premium"
                          required={paymentMethod === 'card'}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'upi' && (
                  <div className="space-y-4 animate-fade-in text-center py-4">
                    <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-border rounded-2xl bg-secondary/30 mb-4">
                      <div className="w-32 h-32 bg-white rounded-lg flex items-center justify-center mb-3 shadow-sm">
                        {/* QR Placeholder */}
                        <div className="grid grid-cols-4 gap-1 p-2">
                          {[...Array(16)].map((_, i) => (
                            <div key={i} className={`w-5 h-5 ${i % 3 === 0 ? 'bg-black' : 'bg-gray-200'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Scan QR to Pay</p>
                    </div>

                    <div className="space-y-4 text-left">
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          <User className="inline-block w-4 h-4 mr-1" />
                          Full Name
                        </label>
                        <input
                          type="text"
                          name="upiName"
                          value={formData.upiName}
                          onChange={handleChange}
                          placeholder="John Doe"
                          className="input-premium"
                          required={paymentMethod === 'upi'}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">
                          Enter UPI ID
                        </label>
                        <input
                          type="text"
                          name="upiId"
                          value={formData.upiId}
                          onChange={handleChange}
                          placeholder="username@okaxis"
                          className="input-premium"
                          required={paymentMethod === 'upi'}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'netbanking' && (
                  <div className="space-y-4 animate-fade-in">
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        <User className="inline-block w-4 h-4 mr-1" />
                        Account Holder Name
                      </label>
                      <input
                        type="text"
                        name="netbankingName"
                        value={formData.netbankingName}
                        onChange={handleChange}
                        placeholder="John Doe"
                        className="input-premium"
                        required={paymentMethod === 'netbanking'}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Select Your Bank
                      </label>
                      <select
                        name="bankName"
                        value={formData.bankName}
                        onChange={handleChange}
                        className="input-premium"
                        required={paymentMethod === 'netbanking'}
                      >
                        <option value="">Choose a bank...</option>
                        <option value="sbi">State Bank of India</option>
                        <option value="hdfc">HDFC Bank</option>
                        <option value="icici">ICICI Bank</option>
                        <option value="axis">Axis Bank</option>
                        <option value="pnb">Punjab National Bank</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* Region */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    <Globe className="inline-block w-4 h-4 mr-1" />
                    Region
                  </label>
                  <select
                    name="region"
                    value={formData.region}
                    onChange={handleChange}
                    className="input-premium"
                  >
                    <option>India</option>
                    <option>United States</option>
                    <option>Canada</option>
                    <option>United Kingdom</option>
                    <option>Australia</option>
                  </select>
                </div>

                {/* Security Badge */}
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground py-2">
                  <Shield className="w-4 h-4 text-primary" />
                  <span>256-bit SSL encryption</span>
                </div>

                <button type="submit" className="btn-primary w-full text-lg py-4">
                  Pay ₹{currentBooking.totalAmount}
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
