import { Link } from 'react-router-dom';
import { Car, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { ThemeToggle } from './ThemeToggle';

import { useNavigate } from "react-router-dom"; // Added import

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { user, setUser } = useApp();
  const navigate = useNavigate(); // Added hook

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
      <div className="container-tight section-padding py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <Car className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-xl">ParkEasy</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <ThemeToggle />
            {user ? (
              <>
                {user.role === 'admin' ? (
                  <Link to="/admin" className="btn-ghost text-sm">
                    Dashboard
                  </Link>
                ) : (
                  <Link to="/search" className="btn-ghost text-sm">
                    Find Parking
                  </Link>
                )}
                <button
                  onClick={() => {
                    localStorage.removeItem("role"); // Clear role
                    setUser(null);
                    navigate("/"); // Redirect to home
                  }}
                  className="btn-outline text-sm"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/auth" className="btn-ghost text-sm">
                  Login
                </Link>
                <Link to="/auth?signup=true" className="btn-primary text-sm">
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 hover:bg-secondary rounded-lg transition-colors"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-border pt-4 animate-fade-in">
            <div className="flex flex-col gap-2">
              {user ? (
                <>
                  {user.role === 'admin' ? (
                    <Link
                      to="/admin"
                      className="btn-ghost text-left"
                      onClick={() => setIsOpen(false)}
                    >
                      Dashboard
                    </Link>
                  ) : (
                    <Link
                      to="/search"
                      className="btn-ghost text-left"
                      onClick={() => setIsOpen(false)}
                    >
                      Find Parking
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      localStorage.removeItem("role");
                      setUser(null);
                      setIsOpen(false);
                      navigate("/");
                    }}
                    className="btn-outline text-left"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/auth"
                    className="btn-ghost text-left"
                    onClick={() => setIsOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/auth?signup=true"
                    className="btn-primary"
                    onClick={() => setIsOpen(false)}
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
