import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import { FaBookOpen, FaHome, FaChevronRight, FaSignOutAlt, FaBook, FaClipboardList, FaUserShield, FaSearch } from 'react-icons/fa';
import { obtenerPortada } from '../utils/portadas';

const DIAS_MAX_PRESTAMO = 15;

const formatFechaLocal = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export default function SolicitarPrestamo() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [libro, setLibro] = useState(null);
  const [fecha, setFecha] = useState('');
  const [loading, setLoading] = useState(false);

  const hoy = formatFechaLocal(new Date());
  const maxDateObj = new Date();
  maxDateObj.setDate(maxDateObj.getDate() + DIAS_MAX_PRESTAMO);
  const maxFecha = formatFechaLocal(maxDateObj);

  useEffect(() => {
    (async () => {
      const { data } = await apiClient.get('/books');
      setLibro(data.find((l) => l.id === Number(id)));
    })();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fecha) return alert('Selecciona la fecha de devolución');
    if (fecha < hoy) return alert('La fecha no puede ser anterior a hoy.');
    if (fecha > maxFecha) return alert(`La fecha no puede ser después del ${maxFecha} (máximo ${DIAS_MAX_PRESTAMO} días).`);

    setLoading(true);
    try {
      await apiClient.post('/loans/books', {
        bookId: Number(id),
        userId: user.id,
        fechaDevolucionEstimada: fecha
      });
      alert('Préstamo solicitado');
      navigate('/mis-prestamos');
    } catch (e) {
      alert(e.response?.data?.message || 'Error al solicitar préstamo');
    } finally {
      setLoading(false);
    }
  };

  if (!libro) return <p style={{ color: 'white', padding: '2rem' }}>Cargando...</p>;

  return (
    <div className="layout">
      <aside className="sidebar">
        <div>
          <div className="brand-logo">
            <span className="brand-icon-box"><FaBookOpen size={18} /></span>
            <span>LIBRIS.</span>
          </div>
          <div className="nav-links">
            <button className="active" onClick={() => navigate('/catalogo')}><FaBook size={14} /> Catálogo</button>
            <button onClick={() => navigate('/mis-prestamos')}><FaClipboardList size={14} /> Mis Préstamos</button>
            {user?.rol === 'ADMIN' && (
              <button onClick={() => navigate('/admin')}><FaUserShield size={14} /> Panel Admin</button>
            )}
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-promo">
            <p className="sidebar-promo-label">TU BIBLIOTECA DIGITAL</p>
            <p className="sidebar-promo-title">Una nueva historia te espera.</p>
          </div>
          <button onClick={logout} className="btn-logout">
            <FaSignOutAlt /> Cerrar Sesión
          </button>
        </div>
      </aside>

      <main className="main-content">
        <div className="topbar">
          <div className="topbar-search">
            <FaSearch color="#64748B" size={14} aria-hidden="true" />
            <input
              type="text"
              placeholder="Buscar libros por título o autor..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') navigate('/catalogo');
              }}
            />
          </div>
          <div className="topbar-brand-right">LIBRIS</div>
        </div>

        <div className="content-padding">
          <div className="breadcrumb">
            <button type="button" onClick={() => navigate('/catalogo')}>
              <FaHome size={12} /> Catálogo
            </button>
            <FaChevronRight size={10} />
            <span style={{ color: '#ffffff' }}>{libro.titulo}</span>
          </div>

          <div className="header-title">
            <h2>Solicitud de préstamo</h2>
          </div>

          <div className="detail-card">
            <img
              src={obtenerPortada(libro.titulo)}
              alt={`Portada de ${libro.titulo}`}
              className="detail-cover"
            />

            <div style={{ flex: 1 }}>
              <p className="eyebrow">FICHA DE LECTURA</p>
              <h2 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '0.25rem' }}>{libro.titulo}</h2>

              <ul className="detail-meta-list">
                <li>Autor: {libro.autor}</li>
                <li>Categoría: {libro.categoria || 'General'}</li>
                <li>ISBN: {libro.isbn || 'No disponible'}</li>
                <li>Stock total: {libro.stockTotal ?? libro.stockDisponible}</li>
                <li>Disponibles: {libro.stockDisponible}</li>
              </ul>

              <span className="detail-pill">
                Stock disponible: {libro.stockDisponible}
              </span>

              <form onSubmit={handleSubmit}>
                <label
                  htmlFor="fecha-devolucion"
                  style={{ display: 'block', fontSize: '0.84rem', fontWeight: 600, marginBottom: '0.6rem' }}
                >
                  Fecha estimada de devolución (entre {hoy} y {maxFecha})
                </label>

                <div className="detail-form-row">
                  <input
                    id="fecha-devolucion"
                    type="date"
                    className="detail-date-input"
                    min={hoy}
                    max={maxFecha}
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    required
                  />
                  <button
                    type="submit"
                    className="btn-primary"
                    style={{ width: 'auto', minWidth: '210px' }}
                    disabled={loading}
                  >
                    {loading ? 'Enviando...' : 'Confirmar Solicitud'}
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => navigate('/catalogo')}
                  >
                    Cancelar
                  </button>
                </div>

                <p style={{ fontSize: '0.78rem', color: 'var(--text-soft)', marginTop: '0.8rem' }}>
                  Consulta la información antes de confirmar tu solicitud.
                </p>
              </form>
            </div>
          </div>

          <div className="surface-card" style={{ marginBottom: 0 }}>
            <h3 className="surface-card-title">Acerca de esta lectura</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.65 }}>
              {libro.descripcion ||
                `${libro.titulo}, escrito por ${libro.autor}, forma parte del catálogo de ${libro.categoria || 'la biblioteca universitaria'} en LIBRIS. Revisa las fechas disponibles antes de confirmar tu préstamo.`}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
} 