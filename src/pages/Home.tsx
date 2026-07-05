import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <header className="flex justify-between items-center bg-white p-4 rounded-xl shadow-md mb-8">
        <h1 className="text-3xl font-black text-blue-700 tracking-tighter">Fly Away ✈️</h1>
        
        <div className="flex items-center gap-6">
          <span className="font-medium text-gray-700 text-lg">
            ¡Hola, <span className="font-bold text-blue-600">{userName || 'Viajero'}</span>!
          </span>
          
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white font-semibold px-4 py-2 rounded-lg hover:bg-red-600 transition duration-200 shadow-sm"
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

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
                  <td className="p-4 text-gray-600">{flight.availableSeats}</td>
                  <td className="p-4">
                    <button className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600 text-sm font-bold">
                      Reservar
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