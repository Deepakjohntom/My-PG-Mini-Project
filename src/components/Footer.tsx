import { Car } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-accent text-accent-foreground">
      <div className="container-tight section-padding py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <Car className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="font-display font-bold text-xl">ParkEasy</span>
            </Link>
            <p className="text-accent-foreground/70 max-w-md">
              The smartest way to find and book parking spots in your city.
              Save time, save money, park easy.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-accent-foreground/70">
              <li>
                <Link to="/search" className="hover:text-primary transition-colors">
                  Find Parking
                </Link>
              </li>
              <li>
                <Link to="/auth" className="hover:text-primary transition-colors">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/auth?signup=true" className="hover:text-primary transition-colors">
                  Sign Up
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display font-semibold mb-4">Contact</h4>
            <ul className="space-y-2 text-accent-foreground/70">
              <li>support@parkeasy.com</li>
              <li>1-800-PARK-EASY</li>
              <li>123 Parking Street, City</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-sidebar-border mt-8 pt-8 text-center text-accent-foreground/50 text-sm">
          © ParkEasy. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
