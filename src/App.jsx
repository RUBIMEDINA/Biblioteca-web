import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Catalogo from './pages/Catalogo';
import AdminPanel from './pages/AdminPanel';
import MisPrestamos from './pages/MisPrestamos';
import SolicitarPrestamo from './pages/SolicitarPrestamo';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Rutas Públicas */}
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />

          {/* Rutas Protegidas (Cualquier usuario logueado) */}
          <Route path="/" element={<Navigate to="/catalogo" replace />} />
          <Route path="/catalogo" element={
            <ProtectedRoute allowedRoles={['USER', 'ADMIN']}>
              <Catalogo />
            </ProtectedRoute>
          } />
          <Route path="/solicitar-prestamo/:id" element={
            <ProtectedRoute allowedRoles={['USER', 'ADMIN']}>
              <SolicitarPrestamo />
            </ProtectedRoute>
          } />
          <Route path="/mis-prestamos" element={
            <ProtectedRoute allowedRoles={['USER', 'ADMIN']}>
              <MisPrestamos />
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminPanel />
            </ProtectedRoute>
          } />

          {/* Ruta por defecto (Redirige al login si no existe) */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;