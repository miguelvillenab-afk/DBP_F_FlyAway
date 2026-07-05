import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function MyBookings() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const savedIds = JSON.parse(localStorage.getItem('my_bookings') || '[]');
        
        if (savedIds.length === 0) {
          setLoading(false);
          return;
        }

        const peticiones = savedIds.map((id: number) => api.get(`/flights/book/${id}`));
        
        const respuestas = await Promise.all(peticiones);
        setBookings(respuestas.map(res => res.data));

      } catch (error) {
        console.error("Error cargando reservas", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-md">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Mis Reservas Confirmadas</h2>
          <Link to="/home" className="text-blue-600 hover:underline font-semibold">
            ← Volver a Búsqueda
          </Link>
        </div>

        {loading ? (
          <p className="text-center text-gray-500">Cargando tus reservas...</p>
        ) : bookings.length === 0 ? (
          <div className="text-center py-10 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
            <p className="text-gray-500 mb-4">No tienes ninguna reserva guardada localmente.</p>
            <Link to="/home" className="bg-blue-600 text-white px-4 py-2 rounded font-bold hover:bg-blue-700">
              Buscar un vuelo
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {bookings.map((booking, index) => (
              <div key={index} className="border border-green-200 bg-green-50 p-4 rounded-lg flex justify-between items-center shadow-sm">
                <div>
                  <p className="text-sm text-green-600 font-bold mb-1">ID Reserva: #{booking?.id}</p>
                  <p className="font-bold text-gray-800 text-lg flex items-center gap-2">Vuelo {booking?.flightNumber}</p>
                  <p className="text-gray-700 font-medium text-sm mt-1">Pasajero: {booking?.customerFirstName} {booking?.customerLastName}</p>
                  <p className="text-gray-500 text-sm mt-1">
                    Salida: {booking?.estDepartureTime ? new Date(booking.estDepartureTime).toLocaleString() : 'No especificada'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase shadow-sm">
                    Confirmado
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}