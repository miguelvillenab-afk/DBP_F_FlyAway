import {Route, Routes, BrowserRouter as Router, Navigate} from 'react-router-dom'
import './App.css'
import Register from './pages/Register';
import Login from './pages/Login';
import Home from './pages/Home';
import MyBookings from './pages/MyBookings';
import ProtectedRoute from './ProtectedRoute';

function App() {

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/home" element={ <ProtectedRoute> <Home /> </ProtectedRoute> } />
          <Route path="/my-bookings" element={ <ProtectedRoute> <MyBookings /> </ProtectedRoute> } />
          
          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
