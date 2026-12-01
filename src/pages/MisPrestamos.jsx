import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import apiClient from '../services/apiClient';
import { FaBookOpen, FaSignOutAlt, FaSearch, FaBook, FaClipboardList, FaUserShield } from 'react-icons/fa';
import { obtenerPortada } from '../utils/portadas';

export default function MisPrestamos() {
  const [prestamos, setPrestamos] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    (async () => {
      const { data } = await apiClient.get('/loans/books');
      setPrestamos(data);
    })();
  }, []);

  const total = prestamos.length;
  const activos = prestamos.filter((p) => p.estatus === 'PRESTADO').length;
  const devueltos = prestamos.filter((p) => p.estatus === 'DEVUELTO').length;

  const prestamosFiltrados = prestamos.filter((p) =>
    (p.libro || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="layout">
      <aside className="sidebar">
        <div>
          <div className="brand-logo">
            <span className="brand-icon-box"><FaBookOpen size={18} /></span>
            <span>LIBRIS.</span>
          </div>
          <div className="nav-links">
            <button onClick={() => navigate('/catalogo')}><FaBook size={14} /> Catálogo</button>
            <button className="active"><FaClipboardList size={14} /> Mis Préstamos</button>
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
              aria-label="Buscar libros por título"
              placeholder="Buscar libros por título o autor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="topbar-brand-right">LIBRIS</div>
        </div>

        <div className="content-padding">
          <div className="header-title">
            <p className="eyebrow">Explora más</p>
            <h2>Mis préstamos</h2>
            <p>Consulta tus libros prestados y fechas de devolución</p>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-line" style={{ background: '#A78BFA' }} />
              <div>
                <h2>{total < 10 ? `0${total}` : total}</h2>
                <p>Total de préstamos</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-line" style={{ background: '#8B5CF6' }} />
              <div>
                <h2>{activos < 10 ? `0${activos}` : activos}</h2>
                <p>Prestados</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-line" style={{ background: '#10B981' }} />
              <div>
                <h2>{devueltos < 10 ? `0${devueltos}` : devueltos}</h2>
                <p>Devueltos</p>
              </div>
            </div>
          </div>

          <div className="surface-card">
            <h3 className="surface-card-title">Historial de préstamos</h3>
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Libro</th>
                    <th>Fecha de préstamo</th>
                    <th>Fecha Límite</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {prestamosFiltrados.length === 0 ? (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                        No tienes préstamos registrados.
                      </td>
                    </tr>
                  ) : (
                    prestamosFiltrados.map((p) => (
                      <tr key={p.loanId}>
                        <td>
                          <div className="table-book-cell">
                            <img
                              src={obtenerPortada(p.libro)}
                              alt={p.libro}
                              className="table-book-thumb"
                            />
                            <span style={{ fontWeight: '600' }}>{p.libro}</span>
                          </div>
                        </td>
                        <td>{p.fechaPrestamo || 'N/A'}</td>
                        <td>{p.fechaDevolucionEstimada}</td>
                        <td>
                          <span className={`status ${p.estatus === 'PRESTADO' ? 'prestado' : 'available'}`}>
                            {p.estatus}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <p className="view-count">Mostrando los préstamos de esta vista.</p>
          </div>

          <div className="surface-card" style={{ marginBottom: 0 }}>
            <h3 className="surface-card-title" style={{ marginBottom: '0.35rem' }}>
              Tu próxima lectura empieza aquí
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.1rem' }}>
              Consulta tus fechas de devolución y descubre más libros en el catálogo.
            </p>
            <button
              type="button"
              className="btn-primary"
              style={{ width: 'auto' }}
              onClick={() => navigate('/catalogo')}
            >
              Explorar catálogo
            </button>
          </div>
        </div>
      </main>
    </div>
  );
} 