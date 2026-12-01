import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMail, FiLock, FiLogIn, FiEye, FiEyeOff } from 'react-icons/fi';
import { FaBookOpen } from 'react-icons/fa';
import imagenLogin from '../images/iniciosesion.png';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) return setError('Llena todos los campos.');

    setLoading(true);
    try {
      await login(email, password);
      navigate('/catalogo');
    } catch (err) {
      setError(err.response?.data?.message || 'Credenciales incorrectas.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-image" style={{ backgroundImage: `url(${imagenLogin})` }}>
        <div className="auth-image-overlay" style={{ justifyContent: 'flex-start', paddingTop: '4rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px', fontSize: '2.5rem', fontWeight: 'bold' }}>
            <FaBookOpen style={{ color: '#8B5CF6' }} /> LIBRIS
          </div>
          <p style={{ marginTop: '0.5rem', fontSize: '1.2rem', color: '#E2E8F0' }}>Biblioteca Universitaria</p>

          <div style={{ marginTop: 'auto', marginBottom: '4rem' }}>
            <h1 style={{ fontSize: '3.5rem', lineHeight: '1.2', fontWeight: 'bold' }}>
              Un mundo de<br />conocimiento <span style={{ color: '#8B5CF6' }}>te espera</span>
            </h1>
          </div>
        </div>
      </div>

      <div className="auth-form-container">
        <div className="auth-form">
          <h2>Bienvenido</h2>
          <p className="subtitle">Inicia sesión para continuar</p>

          {error && (
            <div style={{ color: '#EF4444', background: '#EF444420', padding: '10px', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.9rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="login-email">Correo</label>
              <div className="input-wrapper">
                <FiMail className="input-icon" size={20} aria-hidden="true" />
                <input
                  id="login-email"
                  type="email"
                  placeholder="Correo Electrónico"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                />
              </div>
            </div>
            <div className="input-group">
              <label htmlFor="login-password">Contraseña</label>
              <div className="input-wrapper">
                <FiLock className="input-icon" size={20} aria-hidden="true" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Contraseña"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                  style={{ position: 'absolute', right: '1rem', display: 'flex', border: 'none', background: 'none', cursor: loading ? 'not-allowed' : 'pointer', color: '#9CA3AF' }}
                >
                  {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                </button>
              </div>
            </div>
            <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '1rem' }}>
              <FiLogIn size={20} aria-hidden="true" /> {loading ? 'Iniciando...' : 'Iniciar sesión'}
            </button>
          </form>

          <p style={{ textAlign: 'center', color: '#9CA3AF', marginTop: '2rem', fontSize: '0.85rem' }}>
            ¿No tienes cuenta? <Link to="/registro" style={{ color: '#8B5CF6', textDecoration: 'none' }}>Regístrate</Link>
          </p>

          <div style={{ marginTop: '4rem', textAlign: 'center', fontSize: '0.75rem', color: '#4B5563', borderTop: '1px solid #37324A', paddingTop: '1rem' }}>
            Universidad · Aprender · Crecer
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login; 