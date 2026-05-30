import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Car, Mail, Lock, User, ArrowRight, Eye, EyeOff, Sparkles } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import api from "@/api/axios";
import { toast } from "sonner";

export default function Auth() {
  const [searchParams] = useSearchParams();
  const [isSignup, setIsSignup] = useState(searchParams.get('signup') === 'true');
  const [role, setRole] = useState<'user' | 'admin'>('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  // const [name, setName] = useState(''); // Removed as per request
  const navigate = useNavigate();
  const { setUser } = useApp();

  useEffect(() => {
    const savedRole = localStorage.getItem("role");
    if (savedRole === "admin") {
      navigate("/admin", { replace: true });
    } else if (savedRole === "user") {
      navigate("/search", { replace: true });
    }
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsLoading(true);
    try {
      const url = isSignup ? "/signup" : "/login";
      // Include role in payload for both login (not used by backend currently but harmless) and signup
      const data = { email, password, role };

      const response = await api.post(url, data);

      // ✅ SAVE ROLE
      // Backend returns role on login, and now on signup too.
      // Fallback to local state role if backend doesn't return it (for safety)
      const returnedRole = response.data.role || role;
      localStorage.setItem("role", returnedRole);

      // ✅ UPDATE CONTEXT FOR ALL ROLES
      // This ensures Navbar and other components update immediately
      const user = response.data.user || { email, role: returnedRole };
      setUser(user);

      // ✅ NAVIGATE BASED ON ROLE
      if (returnedRole === "admin") {
        navigate("/admin");
      } else {
        navigate("/search");
      }
    } catch (error: any) {
      console.error(error);
      toast.error(error.response?.data?.detail || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex animate-slide-left">
      {/* Left Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <Car className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-xl">ParkEasy</span>
          </Link>

          <h1 className="font-display text-3xl font-bold mb-2">
            {isSignup ? 'Create Account' : 'Welcome Back'}
          </h1>
          <p className="text-muted-foreground mb-8">
            {isSignup
              ? 'Start your journey to stress-free parking'
              : 'Sign in to access your parking account'
            }
          </p>

          {/* Toggle */}
          <div className="flex p-1 bg-secondary rounded-xl mb-8">
            <button
              onClick={() => setIsSignup(false)}
              className={`flex-1 py-3 rounded-lg font-medium transition-all ${!isSignup ? 'bg-background shadow-sm' : 'text-muted-foreground'
                }`}
            >
              Login
            </button>
            <button
              onClick={() => setIsSignup(true)}
              className={`flex-1 py-3 rounded-lg font-medium transition-all ${isSignup ? 'bg-background shadow-sm' : 'text-muted-foreground'
                }`}
            >
              Sign Up
            </button>
          </div>

          {/* Role Selection */}
          <div className="mb-6 animate-pop-in" style={{ animationDelay: '0.1s' }}>
            <label className="block text-sm font-medium mb-3">I am a:</label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setRole('user')}
                className={`flex-1 py-3 px-4 rounded-xl border-2 transition-all ${role === 'user'
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
                  }`}
              >
                <User className="w-5 h-5 mx-auto mb-1" />
                <span className="text-sm font-medium">User</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('admin')}
                className={`flex-1 py-3 px-4 rounded-xl border-2 transition-all ${role === 'admin'
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
                  }`}
              >
                <Car className="w-5 h-5 mx-auto mb-1" />
                <span className="text-sm font-medium">Admin</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name field removed as per user request */}

            <div className="animate-pop-in" style={{ animationDelay: '0.2s' }}>
              <label className="block text-sm font-medium mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input-premium pl-12"
                  required
                />
              </div>
            </div>

            <div className="animate-pop-in" style={{ animationDelay: '0.3s' }}>
              <label className="block text-sm font-medium mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-premium pl-12 pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full text-base py-4 animate-pop-in disabled:opacity-70 disabled:cursor-not-allowed"
              style={{ animationDelay: '0.4s' }}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 animate-spin" />
                  {isSignup ? 'Creating Account...' : 'Signing In...'}
                </div>
              ) : (
                <>
                  {isSignup ? 'Create Account' : 'Sign In'}
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              onClick={() => setIsSignup(!isSignup)}
              className="text-primary font-medium hover:underline"
            >
              {isSignup ? 'Sign in' : 'Sign up'}
            </button>
          </p>
        </div>
      </div>

      {/* Right Panel - Image */}
      <div className="hidden lg:block flex-1 relative">
        <div className="absolute inset-0 bg-accent">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent" />
          <div className="flex flex-col items-center justify-center h-full p-12 text-center">
            <div className="w-24 h-24 bg-primary rounded-3xl flex items-center justify-center mb-8 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <Car className="w-14 h-14 text-primary-foreground" />
            </div>
            <h2 className="font-display text-4xl font-bold text-accent-foreground mb-4 animate-slide-up" style={{ animationDelay: '0.3s' }}>
              Park Smarter,<br />Not Harder
            </h2>
            <p className="text-accent-foreground/70 max-w-md animate-slide-up" style={{ animationDelay: '0.4s' }}>
              Join thousands of drivers who save time and money with our smart parking system.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
