import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getEvents } from '../services/eventService';

const Home = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const isMountedRef = useRef(true);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    isMountedRef.current = true;
    
    const fetchEvents = async () => {
      // Cancel previous request if exists
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      
      abortControllerRef.current = new AbortController();
      const signal = abortControllerRef.current.signal;

      try {
        setLoading(true);
        setError('');
        const data = await getEvents();
        
        if (!isMountedRef.current || signal.aborted) return;
        
        setEvents(data);
      } catch (err) {
        if (!signal.aborted && isMountedRef.current) {
          if (err.code !== 'ERR_CANCELED') {
            setError('Failed to load events. Please try again.');
            console.error(err);
          }
        }
      } finally {
        if (isMountedRef.current && !signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchEvents();

    return () => {
      isMountedRef.current = false;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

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
        <p className="mt-6 text-gray-700 text-xl font-semibold animate-pulse">Loading amazing events...</p>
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
      <div className="text-center mb-20">
        <div className="inline-block mb-6 floating">
          <div className="text-8xl">🎉</div>
        </div>
        <h1 className="text-6xl md:text-8xl font-black gradient-text mb-6 animate-slide-up leading-tight">
          Upcoming Events
        </h1>
        <p className="text-2xl md:text-3xl text-gray-700 font-semibold mb-6 animate-slide-down">Discover and book exciting events near you</p>
        <div className="flex justify-center gap-3 mt-6">
          <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full animate-bounce shadow-lg" style={{ animationDelay: '0s' }}></div>
          <div className="w-3 h-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-bounce shadow-lg" style={{ animationDelay: '0.2s' }}></div>
          <div className="w-3 h-3 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full animate-bounce shadow-lg" style={{ animationDelay: '0.4s' }}></div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {events.map((event, index) => (
          <div
            key={event._id}
            className="glass-card rounded-3xl overflow-hidden card-hover animate-slide-up group glow-on-hover"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="relative h-64 overflow-hidden shimmer">
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent z-10"></div>
              <img
                src={event.image}
                alt={event.name}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-125"
              />
              <div className={`absolute top-5 left-5 ${getCategoryColor(event.category)} text-white px-5 py-2.5 rounded-full text-sm font-black shadow-2xl z-20 backdrop-blur-md border-2 border-white/40 animate-pulse-slow`}>
                {event.category}
              </div>
              <div className="absolute top-5 right-5 bg-white/95 backdrop-blur-lg px-5 py-2.5 rounded-full text-sm font-black text-gray-800 shadow-2xl z-20 border-2 border-white/60">
                <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">{event.seatsAvailable}</span> <span className="text-gray-600">seats</span>
              </div>
            </div>
            
            <div className="p-7 bg-white/80 backdrop-blur-xl">
              <h2 className="text-2xl font-extrabold text-gray-900 mb-3 line-clamp-2 min-h-[3.5rem] group-hover:text-purple-600 transition-colors">
                {event.name}
              </h2>
              
              <p className="text-gray-600 text-sm mb-5 line-clamp-2 min-h-[2.5rem] leading-relaxed">
                {event.description}
              </p>
              
              <div className="space-y-3 mb-6 text-sm">
                <div className="flex items-center text-gray-700 font-medium">
                  <span className="text-xl mr-3">📅</span>
                  <span>{new Date(event.date).toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center text-gray-700 font-medium">
                  <span className="text-xl mr-3">🕐</span>
                  <span>{event.time}</span>
                </div>
                <div className="flex items-center text-gray-700 font-medium">
                  <span className="text-xl mr-3">📍</span>
                  <span className="truncate">{event.venue}</span>
                </div>
              </div>
              
              <Link
                to={`/event/${event._id}`}
                className="block w-full btn-primary text-center text-lg relative overflow-hidden"
              >
                <span className="relative z-10">View Details →</span>
              </Link>
            </div>
          </div>
        ))}
      </div>

      {events.length === 0 && (
        <div className="text-center py-16">
          <p className="text-xl text-gray-600">No events available at the moment.</p>
        </div>
      )}
    </div>
  );
};

export default Home;

