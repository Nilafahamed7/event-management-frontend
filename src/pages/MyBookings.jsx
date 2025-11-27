import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCurrentUser } from '../utils/auth';
import { getUserBookings } from '../services/bookingService';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const user = getCurrentUser();
  const navigate = useNavigate();
  const isMountedRef = useRef(true);
  const abortControllerRef = useRef(null);
  const userId = user?._id || user?.userId;

  useEffect(() => {
    isMountedRef.current = true;

    if (!userId) {
      navigate('/login');
      return;
    }

    const fetchBookings = async () => {
      // Cancel previous request if exists
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      
      // Create new abort controller
      abortControllerRef.current = new AbortController();
      const signal = abortControllerRef.current.signal;

      try {
        setLoading(true);
        setError('');
        const data = await getUserBookings();
        
        if (!isMountedRef.current || signal.aborted) return;
        
        setBookings(data);
      } catch (err) {
        if (!signal.aborted && isMountedRef.current) {
          if (err.code !== 'ERR_CANCELED') {
            setError('Failed to load bookings. Please try again.');
            console.error(err);
          }
        }
      } finally {
        if (isMountedRef.current && !signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchBookings();

    // Cleanup function
    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [userId, navigate]);

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Startup':
        return 'bg-gradient-to-r from-blue-500 to-cyan-500';
      case 'Hackathon':
        return 'bg-gradient-to-r from-purple-500 to-pink-500';
      case 'Meetup':
        return 'bg-gradient-to-r from-green-500 to-emerald-500';
      default:
        return 'bg-gradient-to-r from-gray-500 to-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center relative z-10">
        <div className="inline-block relative">
          <div className="animate-spin rounded-full h-20 w-20 border-4 border-purple-200 border-t-purple-600"></div>
          <div className="absolute inset-0 animate-ping rounded-full h-20 w-20 border-4 border-purple-400 opacity-20"></div>
        </div>
        <p className="mt-6 text-gray-700 text-xl font-semibold animate-pulse">Loading your bookings...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-16 text-center relative z-10">
        <div className="bg-gradient-to-r from-red-50 to-pink-50 border-2 border-red-300 text-red-700 px-8 py-6 rounded-2xl inline-block shadow-xl backdrop-blur-sm">
          <div className="text-4xl mb-2">😔</div>
          <p className="font-semibold">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 animate-fade-in relative z-10">
      <div className="text-center mb-16">
        <h1 className="text-6xl md:text-7xl font-extrabold gradient-text mb-6">
          My Bookings
        </h1>
        <p className="text-2xl text-gray-700 font-medium">View all your booked events</p>
      </div>

      {bookings.length === 0 ? (
        <div className="glass-card rounded-3xl shadow-2xl p-16 text-center border-2 border-white/30">
          <div className="text-8xl mb-6 animate-bounce">📅</div>
          <p className="text-3xl text-gray-700 mb-6 font-bold">You haven't booked any events yet</p>
          <Link
            to="/"
            className="inline-block btn-primary text-lg"
          >
            Browse Events →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {bookings.map((booking, index) => (
            <div
              key={booking._id}
              className="glass-card rounded-3xl overflow-hidden card-hover animate-slide-up group border-2 border-white/30"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="relative h-64 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10"></div>
                <img
                  src={booking.eventId.image}
                  alt={booking.eventId.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-125"
                />
                <div className={`absolute top-5 left-5 ${getCategoryColor(booking.eventId.category)} text-white px-5 py-2 rounded-full text-sm font-bold shadow-2xl z-20 backdrop-blur-sm border border-white/30`}>
                  {booking.eventId.category}
                </div>
                <div className="absolute top-5 right-5 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-2xl z-20 backdrop-blur-sm border border-white/30">
                  ✓ Booked
                </div>
              </div>
              
              <div className="p-7 bg-white/80 backdrop-blur-xl">
                <div className="text-xs text-gray-500 mb-3 font-semibold uppercase tracking-wide">
                  Booked on {new Date(booking.createdAt).toLocaleDateString()}
                </div>
                
                <h2 className="text-2xl font-extrabold text-gray-900 mb-3 line-clamp-2 min-h-[3.5rem] group-hover:text-purple-600 transition-colors">
                  {booking.eventId.name}
                </h2>
                
                <p className="text-gray-600 text-sm mb-5 line-clamp-2 min-h-[2.5rem] leading-relaxed">
                  {booking.eventId.description}
                </p>
                
                <div className="space-y-3 mb-6 text-sm">
                  <div className="flex items-center text-gray-700 font-medium">
                    <span className="text-xl mr-3">📅</span>
                    <span>{new Date(booking.eventId.date).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</span>
                  </div>
                  <div className="flex items-center text-gray-700 font-medium">
                    <span className="text-xl mr-3">🕐</span>
                    <span>{booking.eventId.time}</span>
                  </div>
                  <div className="flex items-center text-gray-700 font-medium">
                    <span className="text-xl mr-3">📍</span>
                    <span className="truncate">{booking.eventId.venue}</span>
                  </div>
                </div>
                
                <Link
                  to={`/event/${booking.eventId._id}`}
                  className="block w-full btn-primary text-center text-lg"
                >
                  View Details →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;

