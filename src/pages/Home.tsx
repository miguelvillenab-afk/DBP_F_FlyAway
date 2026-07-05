import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function Home() {
  const [userName, setUserName] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get('/users/current');
        setUserName(response.data.firstName);
        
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

      <main className="bg-white p-8 rounded-xl shadow-md min-h-[50vh] flex items-center justify-center border-2 border-dashed border-gray-300">
        <h2 className="text-2xl font-semibold text-gray-400">
          El buscador de vuelos se construirá aquí...
        </h2>
      </main>
    </div>
  );
}