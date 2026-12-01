import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import apiClient from '../services/apiClient';
import { FiUser, FiPhone, FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import { FaBookOpen } from 'react-icons/fa';
import imagenRegistro from '../images/registrar.avif';

const Registro = () => {
  const [formData, setFormData] = useState({ nombre: '', matricula: '', telefono: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (formData.password !== formData.confirmPassword) return setError('Las contraseñas no coinciden.');

    setLoading(true);
    try {
      await apiClient.post('/auth/register', {
        nombre: formData.nombre,
        matricula: formData.matricula,
        email: formData.email,
        password: formData.password,
        rol: 'USER'
      });
      alert('Registro exitoso.');
      navigate('/login');
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      const detalleCampo = data?.errors?.map((item) => item.mensaje).join(' ');

      if (status === 409 || /existe|registrad|duplicad/i.test(data?.message || '')) {
        setError('Este usuario (correo o matrícula) ya está registrado.');
      } else {
        setError(detalleCampo || data?.message || 'Error al registrar.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container" style={{ minHeight: '100vh', height: 'auto' }}>
      <div className="auth-form-container" style={{ flex: 1 }}>
        <div className="auth-form">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            <FaBookOpen style={{ color: '#8B5CF6' }} /> LIBRIS
          </div>
          <h2>Crear cuenta</h2>
          <p className="subtitle">Biblioteca Universitaria · Únete a la biblioteca</p>

          {error && (
            <div style={{ color: '#EF4444', background: '#EF444420', padding: '10px', borderRadius: '8px', marginBottom: '1rem', fontSize: '0.9rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="registro-nombre">Nombre completo</label>
              <div className="input-wrapper">
                <FiUser className="input-icon" size={18} aria-hidden="true" />
                <input id="registro-nombre" type="text" name="nombre" placeholder="Rosa Luna" value={formData.nombre} onChange={handleChange} required />
              </div>
            </div>
            <div className="input-group">
              <label htmlFor="registro-matricula">Matrícula</label>
              <div className="input-wrapper">
                <FiUser className="input-icon" size={18} aria-hidden="true" />
                <input id="registro-matricula" type="text" name="matricula" placeholder="Matrícula" value={formData.matricula} onChange={handleChange} required />
              </div>
            </div>
            <div className="input-group">
              <label htmlFor="registro-telefono">Teléfono</label>
              <div className="input-wrapper">
                <FiPhone className="input-icon" size={18} aria-hidden="true" />
                <input id="registro-telefono" type="tel" name="telefono" placeholder="449-456-20-84" value={formData.telefono} onChange={handleChange} />
              </div>
            </div>
            <div className="input-group">
              <label htmlFor="registro-email">Correo electrónico</label>
              <div className="input-wrapper">
                <FiMail className="input-icon" size={18} aria-hidden="true" />
                <input id="registro-email" type="email" name="email" placeholder="correo@ejemplo.com" value={formData.email} onChange={handleChange} required />
              </div>
            </div>
            <div className="input-group">
              <label htmlFor="registro-password">Contraseña</label>
              <div className="input-wrapper">
                <FiLock className="input-icon" size={18} aria-hidden="true" />
                <input id="registro-password" type={showPassword ? 'text' : 'password'} name="password" placeholder="••••••••" value={formData.password} onChange={handleChange} required />
                <button
                  type="button"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '1rem', display: 'flex', border: 'none', background: 'none', cursor: 'pointer', color: '#9CA3AF' }}
                >
                  {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
            </div>
            <div className="input-group">
              <label htmlFor="registro-confirmar-password">Confirmar contraseña</label>
              <div className="input-wrapper">
                <FiLock className="input-icon" size={18} aria-hidden="true" />
                <input id="registro-confirmar-password" type={showConfirmPassword ? 'text' : 'password'} name="confirmPassword" placeholder="••••••••" value={formData.confirmPassword} onChange={handleChange} required />
                <button
                  type="button"
                  aria-label={showConfirmPassword ? 'Ocultar confirmación de contraseña' : 'Mostrar confirmación de contraseña'}
                  aria-pressed={showConfirmPassword}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={{ position: 'absolute', right: '1rem', display: 'flex', border: 'none', background: 'none', cursor: 'pointer', color: '#9CA3AF' }}
                >
                  {showConfirmPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '1rem' }}>
              {loading ? 'Registrando...' : 'Crear cuenta'}
            </button>
          </form>
          <p style={{ textAlign: 'center', color: '#9CA3AF', marginTop: '1.5rem', fontSize: '0.9rem' }}>
            ¿Ya tienes cuenta? <Link to="/login" style={{ color: '#8B5CF6', textDecoration: 'none' }}>Inicia sesión</Link>
          </p>
        </div>
      </div>

      <div className="auth-image" style={{ backgroundImage: `url(${imagenRegistro})` }}>
        <div className="auth-image-overlay" style={{ background: 'linear-gradient(to left, rgba(26, 21, 37, 0.6), var(--bg-dark))' }} />
      </div>
    </div>
  );
};

export default Registro; 