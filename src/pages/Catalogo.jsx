import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import apiClient from '../services/apiClient';
import { FaBookOpen, FaSearch, FaSignOutAlt, FaBook, FaClipboardList, FaUserShield } from 'react-icons/fa';
import { obtenerPortada } from '../utils/portadas';

const normalizar = (texto = '') =>
  texto
    .toString()
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const Catalogo = () => {
  const [libros, setLibros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoria, setCategoria] = useState('');

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const cargarLibros = async () => {
      try {
        const { data } = await apiClient.get('/books');
        setLibros(data);
      } catch (error) {
        console.error('Error al cargar libros:', error);
      } finally {
        setLoading(false);
      }
    };

    cargarLibros();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Deduplica categorías ignorando mayúsculas/minúsculas y acentos
  const categoriasMap = new Map();
  libros.forEach((libro) => {
    const raw = (libro.categoria || '').trim();
    if (!raw) return;
    const key = normalizar(raw);
    if (!categoriasMap.has(key)) {
      categoriasMap.set(key, raw.charAt(0).toUpperCase() + raw.slice(1));
    }
  });
  const categorias = Array.from(categoriasMap.values());

  const query = normalizar(search);
  const librosFiltrados = libros.filter((libro) => {
    const matchSearch =
      !query ||
      normalizar(libro.titulo).includes(query) ||
      normalizar(libro.autor).includes(query) ||
      normalizar(libro.isbn).includes(query) ||
      normalizar(libro.categoria).includes(query);
    const matchCategory = categoria === '' || normalizar(libro.categoria) === normalizar(categoria);
    return matchSearch && matchCategory;
  });

  if (loading) return <div style={{ color: 'white', textAlign: 'center', marginTop: '2rem' }}>Cargando...</div>;

  return (
    <div className="layout">
      <aside className="sidebar">
        <div>
          <div className="brand-logo">
            <span className="brand-icon-box"><FaBookOpen size={18} /></span>
            <span>LIBRIS.</span>
          </div>

          <div className="nav-links">
            <button className="active"><FaBook size={14} /> Catálogo</button>
            <button onClick={() => navigate('/mis-prestamos')}><FaClipboardList size={14} /> Mis préstamos</button>
            {user?.rol === 'ADMIN' && (
              <button onClick={() => navigate('/admin')}><FaUserShield size={14} /> Panel Admin</button>
            )}
          </div>

          <div className="sidebar-divider" />

          <div className="category-list">
            <h4>Categoría</h4>
            {categorias.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`category-item ${normalizar(categoria) === normalizar(cat) ? 'active' : ''}`}
                onClick={() => setCategoria(normalizar(categoria) === normalizar(cat) ? '' : cat)}
              >
                <span className="category-dot" />
                <span>{cat}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-promo">
            <p className="sidebar-promo-label">TU BIBLIOTECA DIGITAL</p>
            <p className="sidebar-promo-title">Una nueva historia te espera.</p>
          </div>
          <div className="sidebar-user-box">
            <p style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Usuario:</p>
            <p style={{ fontWeight: '600', fontSize: '0.88rem' }}>{user?.nombre}</p>
            <p style={{ fontSize: '0.75rem', color: '#A78BFA' }}>{user?.rol}</p>
          </div>
          <button onClick={handleLogout} className="btn-logout">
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
              aria-label="Buscar libros por título, autor, ISBN o categoría"
              placeholder="Buscar por título, autor, ISBN o categoría..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', fontSize: '0.85rem' }}
              >
                ✕
              </button>
            )}
          </div>
          <div className="topbar-brand-right">LIBRIS</div>
        </div>

        <div className="content-padding">
          <div className="header-title">
            <h2>Catálogo de libros</h2>
            <p>Encuentra tu próxima lectura y consulta su disponibilidad.</p>
          </div>

          <div className="filters">
            <div className="filters-left">
              <h3>Libros</h3>
              <select
                className="filter-select"
                aria-label="Filtrar por categoría"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
              >
                <option value="">Todas las categorías</option>
                {categorias.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <span className="view-count">{librosFiltrados.length} libros en esta vista</span>
          </div>

          {librosFiltrados.length === 0 ? (
            <div className="surface-card" style={{ textAlign: 'center' }}>
              <p style={{ color: 'var(--text-muted)', marginBottom: '0.9rem' }}>
                No se encontraron libros con los filtros actuales.
              </p>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setSearch('');
                  setCategoria('');
                }}
              >
                Limpiar búsqueda
              </button>
            </div>
          ) : (
            <div className="grid">
              {librosFiltrados.map((libro) => {
                const imgPortada = obtenerPortada(libro.titulo);

                return (
                  <div key={libro.id} className="book-card">
                    <div>
                      <img src={imgPortada} alt={`Portada de ${libro.titulo}`} className="book-cover" />
                      <h3>{libro.titulo}</h3>
                      <p className="author">{libro.autor}</p>
                      <p className="isbn">ISBN: {libro.isbn || 'No disponible'}</p>
                      <span className="category">{libro.categoria || 'General'}</span>
                    </div>
                    <div>
                      <div className={`status ${libro.stockDisponible > 0 ? 'available' : 'unavailable'}`}>
                        {libro.stockDisponible > 0 ? `Disponible · ${libro.stockDisponible}` : 'No disponible'}
                      </div>
                      <button
                        className="btn-card"
                        disabled={libro.stockDisponible === 0}
                        onClick={() => navigate(`/solicitar-prestamo/${libro.id}`)}
                      >
                        Solicitar Préstamo
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Catalogo; 