import api from '../config/api';

export const bookEvent = async (eventId) => {
  const response = await api.post('/bookings', { eventId });
  return response.data;
};

export const getUserBookings = async () => {
  const response = await api.get('/bookings');
  return response.data;
};

export const checkBookingStatus = async (eventId) => {
  const response = await api.get(`/bookings/check/${eventId}`);
  return response.data;
};


