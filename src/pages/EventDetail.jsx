import { useParams, useNavigate, Link } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { getEventById } from '../services/eventService';
import { getCurrentUser } from '../utils/auth';
import { bookEvent, checkBookingStatus } from '../services/bookingService';

const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [booked, setBooked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [message, setMessage] = useState('');
  const user = getCurrentUser();
  const abortControllerRef = useRef(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    const userId = user?._id || user?.userId;
    
    const fetchEvent = async () => {
      // Cancel previous request if exists
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      
      // Create new abort controller
      abortControllerRef.current = new AbortController();
      const signal = abortControllerRef.current.signal;

      try {
        setLoading(true);
        setMessage('');
        
        const eventData = await getEventById(id);
        
        if (!isMountedRef.current || signal.aborted) return;
        
        setEvent(eventData);
        
        if (userId) {
          try {
            const bookingStatus = await checkBookingStatus(id);
            if (!isMountedRef.current || signal.aborted) return;
            setBooked(bookingStatus.booked);
          } catch (bookingErr) {
            if (!signal.aborted) {
              console.error('Booking status error:', bookingErr);
            }
          }
        }
      } catch (err) {
        if (!signal.aborted && isMountedRef.current) {
          console.error(err);
          if (err.code !== 'ERR_CANCELED') {
            setMessage('Failed to load event details');
          }
        }
      } finally {
        if (isMountedRef.current && !signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchEvent();

    // Cleanup function
    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [id, user?._id || user?.userId]);

  const handleBookEvent = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (booked) {
      setMessage('You have already booked this event!');
      return;
    }

    if (event.seatsAvailable <= 0) {
      setMessage('Sorry, no seats available!');
      return;
    }

    try {
      setBooking(true);
      setMessage('');
      await bookEvent(id);
      setBooked(true);
      setMessage('Event booked successfully! 🎉');
      setEvent({ ...event, seatsAvailable: event.seatsAvailable - 1 });
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to book event. Please try again.');
    } finally {
      setBooking(false);
    }
  };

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
        <p className="mt-6 text-gray-700 text-xl font-semibold animate-pulse">Loading event details...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container mx-auto px-4 py-8 text-center relative z-10">
        <div className="text-6xl mb-4">😔</div>
        <p className="text-2xl text-gray-700 mb-6 font-semibold">Event not found</p>
        <Link to="/" className="inline-flex items-center text-blue-600 hover:text-purple-600 font-bold transition-colors text-lg">
          <span className="mr-2">←</span> Back to Events
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in relative z-10">
      <Link
        to="/"
        className="inline-flex items-center text-blue-600 hover:text-purple-600 mb-8 transition-all duration-300 font-bold text-lg group"
      >
        <span className="mr-2 group-hover:-translate-x-1 transition-transform">←</span> Back to Events
      </Link>

      <div className="glass-card rounded-3xl shadow-2xl overflow-hidden glow-on-hover">
        <div className="relative h-96 md:h-[600px] overflow-hidden group shimmer">
          <img
            src={event.image}
            alt={event.name}
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-125"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent"></div>
          <div className="absolute bottom-8 left-8 right-8 animate-slide-up">
            <div className={`inline-block ${getCategoryColor(event.category)} text-white px-6 py-3 rounded-full text-sm font-black mb-4 shadow-2xl backdrop-blur-md border-2 border-white/40 animate-pulse-slow`}>
              {event.category}
            </div>
            <h1 className="text-5xl md:text-7xl font-black text-white mb-3 drop-shadow-2xl leading-tight animate-slide-up" style={{ animationDelay: '0.1s' }}>
              {event.name}
            </h1>
          </div>
        </div>
        
        <div className="p-8 md:p-12 bg-white/90 backdrop-blur-xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="glass-card bg-gradient-to-br from-blue-50 via-purple-50 to-blue-50 p-7 rounded-2xl border border-blue-200/50 hover:scale-105 transition-transform">
              <div className="text-4xl mb-3">📅</div>
              <div className="text-xs text-gray-600 mb-2 font-semibold uppercase tracking-wide">Date</div>
              <div className="text-xl font-bold text-gray-900">
                {new Date(event.date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </div>
            </div>
            
            <div className="glass-card bg-gradient-to-br from-purple-50 via-pink-50 to-purple-50 p-7 rounded-2xl border border-purple-200/50 hover:scale-105 transition-transform">
              <div className="text-4xl mb-3">🕐</div>
              <div className="text-xs text-gray-600 mb-2 font-semibold uppercase tracking-wide">Time</div>
              <div className="text-xl font-bold text-gray-900">{event.time}</div>
            </div>
            
            <div className="glass-card bg-gradient-to-br from-green-50 via-emerald-50 to-green-50 p-7 rounded-2xl border border-green-200/50 hover:scale-105 transition-transform">
              <div className="text-4xl mb-3">📍</div>
              <div className="text-xs text-gray-600 mb-2 font-semibold uppercase tracking-wide">Venue</div>
              <div className="text-xl font-bold text-gray-900">{event.venue}</div>
            </div>
          </div>

          <div className="mb-10">
            <h2 className="text-4xl font-extrabold gradient-text mb-6">About This Event</h2>
            <p className="text-gray-700 leading-relaxed text-lg font-medium">{event.description}</p>
          </div>

          <div className="glass-card bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 p-8 rounded-2xl mb-8 border-2 border-purple-200/50">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-2 font-semibold uppercase tracking-wide">Available Seats</div>
                <div className="text-5xl font-extrabold gradient-text">{event.seatsAvailable}</div>
              </div>
              {event.seatsAvailable > 0 && event.seatsAvailable <= 10 && (
                <div className="bg-orange-100 border-2 border-orange-400 text-orange-700 px-6 py-4 rounded-xl font-bold text-lg animate-pulse">
                  ⚠️ Limited seats!
                </div>
              )}
            </div>
          </div>

          {message && (
            <div
              className={`mb-8 p-6 rounded-2xl shadow-xl ${
                message.includes('successfully')
                  ? 'bg-gradient-to-r from-green-100 to-emerald-100 border-2 border-green-400 text-green-800'
                  : 'bg-gradient-to-r from-yellow-100 to-orange-100 border-2 border-yellow-400 text-yellow-800'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{message.includes('successfully') ? '🎉' : '⚠️'}</span>
                <span className="font-bold text-lg">{message}</span>
              </div>
            </div>
          )}

          <button
            onClick={handleBookEvent}
            disabled={booked || event.seatsAvailable <= 0 || booking}
            className={`w-full md:w-auto px-12 py-5 rounded-2xl font-extrabold text-xl transition-all shadow-2xl ${
              booked || event.seatsAvailable <= 0
                ? 'bg-gray-400 cursor-not-allowed text-white'
                : booking
                ? 'bg-blue-400 cursor-wait text-white'
                : 'btn-primary'
            }`}
          >
            {booking
              ? '⏳ Booking...'
              : booked
              ? '✓ Already Booked'
              : event.seatsAvailable <= 0
              ? 'Sold Out'
              : '🎫 Book Event Now'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventDetail;

