import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { getCurrentUser, logout } from '../utils/auth';

const Navbar = () => {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <>
      {/* Overlay for mobile menu */}
      {isMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/30 backdrop-blur-sm z-30 transition-opacity duration-300"
          onClick={closeMenu}
        ></div>
      )}
      <nav className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white shadow-2xl sticky top-0 z-50 backdrop-blur-xl bg-opacity-95 border-b-2 border-white/30 relative">
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer"></div>
      <div className="container mx-auto px-4 sm:px-6 md:px-8 lg:px-12 py-4 sm:py-5 md:py-6 lg:py-7 relative z-10 overflow-visible">
        <div className="flex justify-between items-center gap-4 sm:gap-6 md:gap-8">
          <Link to="/" onClick={closeMenu} className="flex items-center gap-2 sm:gap-3 md:gap-4 group relative z-20">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-500 rounded-full blur-xl opacity-70 group-hover:opacity-100 transition-opacity animate-pulse"></div>
              <span className="text-3xl sm:text-4xl md:text-5xl relative z-10 block transform group-hover:rotate-12 group-hover:scale-110 transition-all duration-300 animate-bounce">✨</span>
            </div>
            <span className="relative">
              <span className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black bg-gradient-to-r from-white via-yellow-200 via-pink-200 to-purple-200 bg-clip-text text-transparent group-hover:from-yellow-300 group-hover:via-pink-300 group-hover:to-purple-300 transition-all duration-500 relative z-10 block tracking-tight">
                Eventify
              </span>
              <span className="absolute -bottom-1 sm:-bottom-2 left-0 w-0 h-1 sm:h-1.5 bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-500 group-hover:w-full transition-all duration-500 rounded-full"></span>
              <span className="absolute inset-0 bg-gradient-to-r from-white via-yellow-200 via-pink-200 to-purple-200 bg-clip-text text-transparent blur-sm opacity-50 group-hover:opacity-75 transition-opacity">
                Eventify
              </span>
            </span>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-8 xl:space-x-10">
            <Link to="/" className="hover:text-blue-200 transition-all duration-300 font-semibold text-base md:text-lg relative group px-2 py-1">
              Events
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-200 transition-all duration-300 group-hover:w-full"></span>
            </Link>
            
            {user ? (
              <>
                <Link to="/my-bookings" className="hover:text-blue-200 transition-all duration-300 font-semibold text-base md:text-lg relative group px-2 py-1">
                  My Bookings
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-200 transition-all duration-300 group-hover:w-full"></span>
                </Link>
                <div className="flex items-center space-x-4 xl:space-x-5 ml-2">
                  <div className="bg-white/20 backdrop-blur-sm px-4 xl:px-5 py-2 xl:py-2.5 rounded-full border border-white/30 shadow-lg">
                    <span className="text-sm xl:text-base font-medium">👋 Hello, {user.name}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="bg-white/20 hover:bg-white/30 backdrop-blur-sm px-5 xl:px-6 py-2 xl:py-2.5 rounded-xl transition-all duration-300 font-semibold border border-white/30 shadow-lg hover:shadow-xl hover:scale-105"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-blue-200 transition-all duration-300 font-semibold text-base md:text-lg relative group px-2 py-1">
                  Login
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-blue-200 transition-all duration-300 group-hover:w-full"></span>
                </Link>
                <Link
                  to="/signup"
                  className="bg-white text-blue-600 hover:bg-blue-50 px-6 xl:px-7 py-2.5 xl:py-3 rounded-xl transition-all duration-300 font-bold shadow-xl hover:shadow-2xl hover:scale-105 transform border-2 border-transparent hover:border-blue-300 ml-2"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMenu}
            className="lg:hidden relative z-20 p-2 rounded-lg bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/30 transition-all duration-300"
            aria-label="Toggle menu"
          >
            <div className="w-6 h-6 flex flex-col justify-center items-center gap-1.5">
              <span className={`block h-0.5 w-6 bg-white rounded-full transition-all duration-300 ${isMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
              <span className={`block h-0.5 w-6 bg-white rounded-full transition-all duration-300 ${isMenuOpen ? 'opacity-0' : ''}`}></span>
              <span className={`block h-0.5 w-6 bg-white rounded-full transition-all duration-300 ${isMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></span>
            </div>
          </button>
        </div>

        {/* Mobile Menu */}
        <div className={`lg:hidden absolute top-full left-0 right-0 w-full bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 backdrop-blur-xl border-t-2 border-white/30 shadow-2xl z-40 transition-all duration-500 ease-in-out ${
          isMenuOpen ? 'max-h-[600px] opacity-100 visible translate-y-0' : 'max-h-0 opacity-0 invisible -translate-y-4'
        }`}>
          <div className={`container mx-auto px-4 sm:px-6 py-6 space-y-4 transition-all duration-500 ${
            isMenuOpen ? 'transform translate-y-0' : 'transform -translate-y-4'
          }`}>
            <Link
              to="/"
              onClick={closeMenu}
              className="block py-4 px-5 rounded-xl bg-white/10 hover:bg-white/20 active:bg-white/25 backdrop-blur-sm border border-white/30 transition-all duration-300 font-semibold text-lg text-center shadow-lg"
            >
              📅 Events
            </Link>
            
            {user ? (
              <>
                <Link
                  to="/my-bookings"
                  onClick={closeMenu}
                  className="block py-4 px-5 rounded-xl bg-white/10 hover:bg-white/20 active:bg-white/25 backdrop-blur-sm border border-white/30 transition-all duration-300 font-semibold text-lg text-center shadow-lg"
                >
                  🎫 My Bookings
                </Link>
                <div className="pt-2 space-y-3">
                  <div className="bg-white/20 backdrop-blur-sm px-5 py-4 rounded-xl border border-white/30 shadow-lg text-center">
                    <span className="text-base font-medium">👋 Hello, {user.name}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full bg-white/20 hover:bg-white/30 active:bg-white/40 backdrop-blur-sm px-6 py-4 rounded-xl transition-all duration-300 font-semibold border border-white/30 shadow-lg active:scale-95 text-lg"
                  >
                    🚪 Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="block py-4 px-5 rounded-xl bg-white/10 hover:bg-white/20 active:bg-white/25 backdrop-blur-sm border border-white/30 transition-all duration-300 font-semibold text-lg text-center shadow-lg"
                >
                  🔐 Login
                </Link>
                <Link
                  to="/signup"
                  onClick={closeMenu}
                  className="block py-4 px-5 rounded-xl bg-white text-blue-600 hover:bg-blue-50 active:bg-blue-100 transition-all duration-300 font-bold shadow-xl active:scale-95 border-2 border-transparent hover:border-blue-300 text-center text-lg"
                >
                  ✨ Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
    </>
  );
};

export default Navbar;

