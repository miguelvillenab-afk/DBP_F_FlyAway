import {Route, Routes, BrowserRouter as Router, Navigate} from 'react-router-dom'
import './App.css'
import Register from './pages/Register';
import Login from './pages/Login';
import Home from './pages/Home';

function App() {

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/flights" element={<Home />} />
        
          <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
      </div>
    </Router>
  )
}

export default App
