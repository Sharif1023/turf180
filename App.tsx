
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Home, 
  Calendar, 
  CreditCard, 
  CheckCircle, 
  LayoutDashboard, 
  Settings, 
  LogOut, 
  Search, 
  Menu, 
  X,
  MapPin,
  Phone,
  Clock,
  Instagram,
  Facebook,
  Eye,
  MessageSquare,
  ChevronUp
} from 'lucide-react';
import { getAdminProfile } from './store';

// Pages
import HomePage from './pages/HomePage';
import BookingPage from './pages/BookingPage';
import CheckoutPage from './pages/CheckoutPage';
import SuccessPage from './pages/SuccessPage';
import LookupPage from './pages/LookupPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminBookings from './pages/AdminBookings';
import AdminSettings from './pages/AdminSettings';
import AdminReviews from './pages/AdminReviews';

// Scroll to top on navigation
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

// Global Back to Top Button Component
const BackToTopButton = () => {
  const [isVisible, setIsVisible] = useState(false);

  // Show button when page is scrolled down
  const toggleVisibility = () => {
    if (window.pageYOffset > 300) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    window.addEventListener('scroll', toggleVisibility);
    return () => {
      window.removeEventListener('scroll', toggleVisibility);
    };
  }, []);

  return (
    <button
      onClick={scrollToTop}
      aria-label="Back to top"
      className={`fixed bottom-6 right-6 z-[100] p-3 rounded-full bg-emerald-600 text-white shadow-2xl transition-all duration-300 transform hover:scale-110 active:scale-95 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${
        isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-10 scale-50 pointer-events-none'
      }`}
    >
      <ChevronUp size={24} strokeWidth={3} />
    </button>
  );
};

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith('/admin');
  const isLoggedIn = !!localStorage.getItem('eliteturf_token');

  // Close menu when location changes
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  if (isAdminPath && location.pathname !== '/admin/login') {
    return null; 
  }

  return (
    <>
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-emerald-600 p-1.5 rounded-lg text-white">
              <Calendar size={20} strokeWidth={2.5} />
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-900">Elite<span className="text-emerald-600">Turf</span></span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-sm font-medium hover:text-emerald-600 transition-colors">Home</Link>
            <Link to="/booking" className="text-sm font-medium hover:text-emerald-600 transition-colors">Book Now</Link>
            <Link to="/lookup" className="text-sm font-medium hover:text-emerald-600 transition-colors">My Bookings</Link>
            {isLoggedIn ? (
              <Link to="/admin/dashboard" className="text-sm font-bold text-emerald-600 flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-100 hover:bg-emerald-100 transition-all">
                <LayoutDashboard size={16} /> Admin Dashboard
              </Link>
            ) : (
              <Link to="/admin/login" className="text-sm font-medium text-gray-400 hover:text-gray-600">Admin</Link>
            )}
          </nav>

          {/* Mobile Menu Toggle */}
          <button className="md:hidden text-gray-600 p-2 hover:bg-gray-100 rounded-lg" onClick={() => setIsOpen(true)} aria-label="Open menu">
            <Menu size={24} />
          </button>
        </div>
      </header>

      {/* Backdrop for Mobile Menu */}
      <div 
        className={`fixed inset-0 bg-black/40 backdrop-blur-[2px] z-50 transition-opacity duration-300 md:hidden ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      />

      {/* Refined Mobile Menu (Floating Card, Adaptive Width/Height) */}
      <div 
        className={`fixed top-20 right-4 h-fit w-fit max-w-[40%] bg-white/95 backdrop-blur-md z-[60] shadow-2xl rounded-2xl border border-gray-100 transform transition-transform duration-300 ease-in-out md:hidden ${isOpen ? 'translate-x-0' : 'translate-x-[calc(100%+1rem)]'}`}
      >
        <div className="flex flex-col p-2 min-w-[140px]">
          <div className="flex justify-end p-1">
            <button onClick={() => setIsOpen(false)} className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={18} />
            </button>
          </div>
          
          <nav className="flex flex-col gap-1 px-1 pb-2">
            <Link to="/" className="flex items-center gap-3 text-xs font-bold text-gray-700 hover:text-emerald-600 p-2.5 rounded-xl hover:bg-emerald-50 transition-all whitespace-nowrap">
              <Home size={16} /> Home
            </Link>
            <Link to="/booking" className="flex items-center gap-3 text-xs font-bold text-gray-700 hover:text-emerald-600 p-2.5 rounded-xl hover:bg-emerald-50 transition-all whitespace-nowrap">
              <Calendar size={16} /> Book Now
            </Link>
            <Link to="/lookup" className="flex items-center gap-3 text-xs font-bold text-gray-700 hover:text-emerald-600 p-2.5 rounded-xl hover:bg-emerald-50 transition-all whitespace-nowrap">
              <Search size={16} /> My Bookings
            </Link>
            
            <div className="mt-2 pt-2 border-t border-gray-100">
              {isLoggedIn ? (
                <Link to="/admin/dashboard" className="flex items-center gap-3 text-[10px] font-black text-emerald-600 p-2.5 rounded-xl bg-emerald-50 uppercase tracking-widest whitespace-nowrap">
                  <LayoutDashboard size={14} /> Admin
                </Link>
              ) : (
                <Link to="/admin/login" className="flex items-center gap-3 text-[10px] font-black text-gray-400 p-2.5 rounded-xl hover:bg-gray-50 uppercase tracking-widest whitespace-nowrap">
                  <Settings size={14} /> Admin Panel
                </Link>
              )}
            </div>
          </nav>
        </div>
      </div>
    </>
  );
};

const Footer = () => {
  const location = useLocation();
  if (location.pathname.startsWith('/admin')) return null;

  return (
    <footer className="bg-gray-900 text-gray-300 py-12">
      <div className="container mx-auto px-4">
        {/* Responsive Footer Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-10">
          <div className="hidden md:block space-y-4">
            <Link to="/" className="flex items-center gap-2 text-white">
              <div className="bg-emerald-600 p-1.5 rounded-lg text-white">
                <Calendar size={20} strokeWidth={2.5} />
              </div>
              <span className="text-xl font-bold">EliteTurf</span>
            </Link>
            <p className="text-sm leading-relaxed text-gray-400">
              The premier destination for football enthusiasts. Premium FIFA-standard grass, professional lighting, and world-class amenities.
            </p>
          </div>
          
          <div className="hidden md:block">
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-emerald-500 transition-colors">Home</Link></li>
              <li><Link to="/booking" className="hover:text-emerald-500 transition-colors">Book Slots</Link></li>
              <li><Link to="/lookup" className="hover:text-emerald-500 transition-colors">Find Booking</Link></li>
              <li><Link to="/admin/login" className="hover:text-emerald-500 transition-colors">Admin Portal</Link></li>
            </ul>
          </div>

          {/* Contact and Newsletter show on mobile in a single row */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm md:text-base">Contact</h4>
            <ul className="space-y-3 text-[10px] md:text-sm">
              <li className="flex items-start gap-2">
                <MapPin size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                <span>Sector 45, NY</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={14} className="text-emerald-500" />
                <span>(555) 123-4567</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock size={14} className="text-emerald-500" />
                <span>06:00 AM - 11 PM</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4 text-sm md:text-base">Newsletter</h4>
            <p className="text-[10px] text-gray-400 mb-4 md:text-xs">Join for tournaments and offers.</p>
            <div className="flex flex-col gap-2">
              <input type="email" placeholder="Email" className="bg-gray-800 border-none rounded px-3 py-2 text-[10px] md:text-sm w-full focus:ring-1 focus:ring-emerald-500" />
              <button className="bg-emerald-600 text-white px-4 py-2 rounded text-[10px] md:text-sm font-medium hover:bg-emerald-700">Join</button>
            </div>
          </div>
        </div>
        
        <div className="border-t border-gray-800 mt-12 pt-8 text-center text-[10px] md:text-xs text-gray-500">
          &copy; {new Date().getFullYear()} EliteTurf Arena. Built for champions.
        </div>
      </div>
    </footer>
  );
};

const AdminLayout = ({ children }: { children?: React.ReactNode }) => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const [adminName, setAdminName] = useState('Admin');

  useEffect(() => {
    const profile = getAdminProfile();
    setAdminName(profile.name);
  }, [pathname]);

  // Close sidebar on mobile navigation
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem('eliteturf_token');
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex overflow-hidden">
      {/* Sidebar Overlay for Mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity duration-300" 
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed lg:static inset-y-0 left-0 bg-gray-900 text-gray-400 w-64 z-50 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} transition-transform duration-300 ease-in-out flex-shrink-0 flex flex-col`}
      >
        <div className="p-6 h-16 border-b border-gray-800 flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <LayoutDashboard size={20} className="text-emerald-500" />
            <span className="font-bold text-lg">Elite Admin</span>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>
        <nav className="p-4 space-y-2 flex-grow">
          <Link to="/admin/dashboard" className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all ${pathname === '/admin/dashboard' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/20' : 'hover:bg-gray-800 hover:text-white'}`}>
            <LayoutDashboard size={18} />
            <span className="text-sm font-medium">Dashboard</span>
          </Link>
          <Link to="/admin/bookings" className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all ${pathname === '/admin/bookings' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/20' : 'hover:bg-gray-800 hover:text-white'}`}>
            <Calendar size={18} />
            <span className="text-sm font-medium">Bookings</span>
          </Link>
          <Link to="/admin/reviews" className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all ${pathname === '/admin/reviews' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/20' : 'hover:bg-gray-800 hover:text-white'}`}>
            <MessageSquare size={18} />
            <span className="text-sm font-medium">Reviews</span>
          </Link>
          <Link to="/admin/settings" className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all ${pathname === '/admin/settings' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/20' : 'hover:bg-gray-800 hover:text-white'}`}>
            <Settings size={18} />
            <span className="text-sm font-medium">Turf Settings</span>
          </Link>
          
          <div className="border-t border-gray-800 my-4 pt-4">
            <Link to="/" className="flex items-center gap-3 px-4 py-2.5 rounded-lg hover:bg-emerald-600/20 hover:text-emerald-400 transition-all text-emerald-500/80">
              <Eye size={18} />
              <span className="text-sm font-bold">View Public Site</span>
            </Link>
          </div>

          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg hover:bg-red-900/30 hover:text-red-400 transition-all text-left mt-8"
          >
            <LogOut size={18} />
            <span className="text-sm font-medium">Sign Out</span>
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-gray-50 overflow-y-auto overflow-x-hidden">
        <header className="h-16 bg-white border-b flex items-center px-4 sm:px-8 justify-between sticky top-0 z-30 flex-shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 -ml-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
              <Menu size={24} />
            </button>
            <h2 className="hidden sm:block text-sm font-bold text-gray-500 uppercase tracking-widest">Admin Control</h2>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline-block text-sm font-medium text-gray-700">Welcome, {adminName}</span>
            <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs shadow-inner uppercase">
              {adminName.substring(0, 2)}
            </div>
          </div>
        </header>
        <div className="p-4 sm:p-8 relative">
          {children}
        </div>
      </div>
    </div>
  );
};

const ProtectedRoute = ({ children }: { children?: React.ReactNode }) => {
  const navigate = useNavigate();
  const token = localStorage.getItem('eliteturf_token');

  useEffect(() => {
    if (!token) {
      navigate('/admin/login');
    }
  }, [token, navigate]);

  if (!token) return null;

  return <AdminLayout>{children}</AdminLayout>;
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <ScrollToTop />
      <div className="flex flex-col min-h-screen">
        <Header />
        <div className="flex-grow relative">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/booking" element={<BookingPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/success" element={<SuccessPage />} />
            <Route path="/lookup" element={<LookupPage />} />
            
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/bookings" element={<ProtectedRoute><AdminBookings /></ProtectedRoute>} />
            <Route path="/admin/settings" element={<ProtectedRoute><AdminSettings /></ProtectedRoute>} />
            <Route path="/admin/reviews" element={<ProtectedRoute><AdminReviews /></ProtectedRoute>} />
          </Routes>
          {/* Always available Back to Top button */}
          <BackToTopButton />
        </div>
        <Footer />
      </div>
    </HashRouter>
  );
};

export default App;
