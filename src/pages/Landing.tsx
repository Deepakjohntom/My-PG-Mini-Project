import { Search, CreditCard, Clock, Shield, MapPin, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { TypewriterEffect } from '@/components/ui/typewriter-effect';
import { useApp } from '@/context/AppContext';
import heroImage from '@/assets/hero-parking.jpg';

const features = [
  {
    icon: Search,
    title: 'Search Easily',
    description: 'Find available parking spots near your destination in seconds.',
  },
  {
    icon: Clock,
    title: 'Book Instantly',
    description: 'Reserve your spot ahead of time with just a few taps.',
  },
  {
    icon: CreditCard,
    title: 'Pay Securely',
    description: 'Quick and secure payment options for hassle-free transactions.',
  },
  {
    icon: Shield,
    title: 'Safe & Secure',
    description: 'All locations are verified and monitored 24/7.',
  },
];

import { NumberFlow } from '@/components/ui/number-flow';

const stats = [
  { value: 500, suffix: '+', label: 'Parking Locations' },
  { value: 50, suffix: 'K+', label: 'Happy Customers' },
  { value: 98, suffix: '%', label: 'Satisfaction Rate' },
  { value: 24, suffix: '/7', label: 'Support Available' },
];

export default function Landing() {
  const { user } = useApp();
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center pt-20">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src={heroImage}
            alt="Modern parking garage"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-background/40" />
        </div>

        <div className="container-tight section-padding relative z-10">
          <div className="max-w-2xl">
            {/* <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full mb-6 animate-slide-up">
              <Star className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">Trusted by 50,000+ drivers</span>
            </div> */}

            <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              Smart Car{' '}
              <TypewriterEffect
                words={["Parking"]}
                className="text-primary"
                cursorClassName="text-primary"
              />{' '}
            </h1>
            <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold mb-6 animate-slide-up">System</h1>

            <p className="text-lg md:text-xl text-muted-foreground mb-8 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              Find, book, and pay for parking spots in seconds.
              The easiest way to park in the city.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 animate-slide-up" style={{ animationDelay: '0.3s' }}>
              {user ? (
                user.role === 'admin' ? (
                  <Link to="/admin" className="btn-primary text-lg px-8 py-4">
                    Go to Dashboard
                  </Link>
                ) : (
                  <Link to="/search" className="btn-primary text-lg px-8 py-4">
                    Find Parking
                  </Link>
                )
              ) : (
                <>
                  <Link to="/auth?signup=true" className="btn-primary text-lg px-8 py-4">
                    Get Started Free
                  </Link>
                  <Link to="/auth" className="btn-outline text-lg px-8 py-4">
                    Login
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-accent text-accent-foreground py-12 animate-pop-in" style={{ animationDelay: '0.1s' }}>
        <div className="container-tight section-padding py-0">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="font-display text-3xl md:text-4xl font-bold text-primary mb-2">
                  <NumberFlow
                    value={stat.value}
                    suffix={stat.suffix}
                    duration={2500}
                    delay={index * 200}
                  />
                </div>
                <div className="text-accent-foreground/70 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="section-padding bg-secondary/30 animate-pop-in" style={{ animationDelay: '0.2s' }}>
        <div className="container-tight">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Why Choose <span className="gradient-text">ParkEasy</span>?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We make parking simple, secure, and stress-free. Here's how we do it.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="glass-card-hover p-6 text-center"
              >
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding animate-pop-in" style={{ animationDelay: '0.3s' }}>
        <div className="container-tight">
          <div className="glass-card p-8 md:p-12 text-center bg-gradient-to-br from-accent to-accent/90">
            <MapPin className="w-12 h-12 text-primary mx-auto mb-6" />
            <h2 className="font-display text-3xl md:text-4xl font-bold text-accent-foreground mb-4">
              Ready to Park Smarter?
            </h2>
            <p className="text-accent-foreground/70 mb-8 max-w-xl mx-auto">
              Join thousands of drivers who save time and money with ParkEasy.
              Start your journey to stress-free parking today.
            </p>
            <Link to="/auth?signup=true" className="btn-primary text-lg px-8 py-4 inline-flex">
              Create Free Account
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
