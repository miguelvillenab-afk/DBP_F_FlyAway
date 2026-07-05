import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

export default function Home() {
  const [userName, setUserName] = useState('');

  const [searchParams, setSearchParams] = useState({
    airlineName: '',
    flightNumber: '',
    startDate: '',
    endDate: ''
  });

  const [flights, setFlights] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get('/users/current');
        setUserName(response.data.username);
        
      } catch (error) {
        console.error("No autorizado o error de conexión", error);
        localStorage.removeItem('token');
        navigate('/login');
      }
    };

    fetchUser();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchParams({ ...searchParams, [e.target.name]: e.target.value });
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const queryParams: any = {};
    
    if (searchParams.airlineName) queryParams.airlineName = searchParams.airlineName;
    if (searchParams.flightNumber) queryParams.flightNumber = searchParams.flightNumber;
    
    if (searchParams.startDate) queryParams.startDate = `${searchParams.startDate}:00Z`;
    if (searchParams.endDate) queryParams.endDate = `${searchParams.endDate}:00Z`;

    try {
      const response = await api.get('/flights/search', { params: queryParams });
      setFlights(response.data.items);
    } catch (err: any) {
      setError('Ocurrió un error al buscar los vuelos.');
      console.error(err);
    }
  };

  const handleBooking = async (flightId: number) => {
    setError('');
    setSuccessMsg('');

    try {
      const response = await api.post('/flights/book', { flightId: flightId });
      
      const bookingId = response.data.id; 
      const misReservas = JSON.parse(localStorage.getItem('my_bookings') || '[]');
      misReservas.push(bookingId);
      localStorage.setItem('my_bookings', JSON.stringify(misReservas));

      setSuccessMsg('¡Reserva confirmada exitosamente!');
      
      setFlights(currentFlights => 
        currentFlights.map(flight => 
          flight.id === flightId ? { ...flight, availableSeats: flight.availableSeats - 1 } : flight
        )
      );
    } catch (err: any) {
      if (err.response?.data?.detail) setError(err.response.data.detail);
      else setError('No se pudo realizar la reserva.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <header className="flex justify-between items-center bg-white p-4 rounded-xl shadow-md mb-8">
        <h1 className="text-3xl font-black text-blue-700 tracking-tighter">Fly Away ✈️</h1>
        <div className="flex items-center gap-4">
          <span className="font-medium text-gray-700">
            ¡Hola, <span className="font-bold text-blue-600">{userName || 'Viajero'}</span>!
          </span>
          
          <Link to="/my-bookings" className="bg-blue-100 text-blue-700 font-semibold px-4 py-2 rounded-lg hover:bg-blue-200 transition">
            Mis Reservas
          </Link>

          <button onClick={handleLogout} className="bg-red-500 text-white font-semibold px-4 py-2 rounded-lg hover:bg-red-600 transition">
            Cerrar Sesión
          </button>
        </div>
      </header>

      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded shadow-sm" role="alert">
          <p className="font-bold">Error en la reserva</p>
          <p>{error}</p>
        </div>
      )}
      
      {successMsg && (
        <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-6 rounded shadow-sm" role="alert">
          <p className="font-bold">¡Éxito!</p>
          <p>{successMsg}</p>
        </div>
      )}

      <div className="bg-white p-6 rounded-xl shadow-md mb-8">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Buscar Vuelos</h2>
        
        {error && <div className="text-red-600 bg-red-100 p-2 rounded mb-4">{error}</div>}

        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Aerolínea</label>
            <input type="text" name="airlineName" value={searchParams.airlineName} onChange={handleInputChange} placeholder="Ej. LATAM" className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nº Vuelo</label>
            <input type="text" name="flightNumber" value={searchParams.flightNumber} onChange={handleInputChange} placeholder="Ej. LA123" className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Desde</label>
            <input type="datetime-local" name="startDate" value={searchParams.startDate} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hasta</label>
            <input type="datetime-local" name="endDate" value={searchParams.endDate} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 outline-none"/>
          </div>
          <button type="submit" className="bg-blue-600 text-white font-bold py-2 px-4 rounded hover:bg-blue-700 h-10">
            Buscar
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-blue-800 text-white">
              <th className="p-4">Aerolínea</th>
              <th className="p-4">Vuelo</th>
              <th className="p-4">Salida</th>
              <th className="p-4">Llegada</th>
              <th className="p-4">Asientos</th>
              <th className="p-4">Acción</th>
            </tr>
          </thead>
          <tbody>
            {flights.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-gray-500">No se encontraron vuelos. Realiza una búsqueda.</td>
              </tr>
            ) : (
              flights.map((flight) => (
                <tr key={flight.id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="p-4 font-semibold text-gray-800">{flight.airlineName}</td>
                  <td className="p-4 text-blue-600 font-bold">{flight.flightNumber}</td>
                  <td className="p-4 text-gray-600">{new Date(flight.estDepartureTime).toLocaleString()}</td>
                  <td className="p-4 text-gray-600">{new Date(flight.estArrivalTime).toLocaleString()}</td>
                  <td className="p-4 text-center font-mono">
                    <span className={flight.availableSeats === 0 ? 'text-red-500 font-bold' : 'text-gray-800'}>
                      {flight.availableSeats}
                    </span>
                  </td>
                  <td className="p-4 text-center">
                    <button 
                      onClick={() => handleBooking(flight.id)}
                      disabled={flight.availableSeats === 0}
                      className={`px-4 py-2 rounded text-sm font-bold text-white transition 
                        ${flight.availableSeats === 0 
                          ? 'bg-gray-400 cursor-not-allowed' 
                          : 'bg-green-500 hover:bg-green-600 shadow-sm'}`}
                    >
                      {flight.availableSeats === 0 ? 'Agotado' : 'Reservar'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}