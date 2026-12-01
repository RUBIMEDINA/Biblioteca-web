import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import apiClient from '../services/apiClient';
import {
  FaBookOpen,
  FaPlus,
  FaUsers,
  FaSignOutAlt,
  FaSearch,
  FaBell,
  FaTachometerAlt,
  FaBook,
  FaClipboardList,
  FaChevronDown
} from 'react-icons/fa';
import { obtenerPortada } from '../utils/portadas';

const normalizar = (texto = '') =>
  texto
    .toString()
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const AdminPanel = () => {
  const [tab, setTab] = useState('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = (user?.nombre || 'AD').slice(0, 2).toUpperCase();

  return (
    <div className="layout">
      <aside className="sidebar">
        <div>
          <div className="brand-logo">
            <span className="brand-icon-box"><FaBookOpen size={18} /></span>
            <span>LIBRIS.</span>
          </div>

          <p className="sidebar-section-label">ADMINISTRACIÓN</p>
          <div className="nav-links">
            <button className={tab === 'dashboard' ? 'active' : ''} onClick={() => setTab('dashboard')}>
              <FaTachometerAlt size={14} /> Dashboard
            </button>
            <button className={tab === 'libros' ? 'active' : ''} onClick={() => setTab('libros')}>
              <FaBook size={14} /> Gestión de libros
            </button>
            <button className={tab === 'prestamos' ? 'active' : ''} onClick={() => setTab('prestamos')}>
              <FaClipboardList size={14} /> Préstamos
            </button>
            <button className={tab === 'usuarios' ? 'active' : ''} onClick={() => setTab('usuarios')}>
              <FaUsers size={14} /> Usuarios
            </button>
          </div>

          <div className="sidebar-divider" />
          <div className="nav-links">
            <button onClick={() => navigate('/catalogo')}>
              <FaBookOpen size={14} /> Ver Catálogo
            </button>
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-user-box">
            <p style={{ fontSize: '0.72rem', color: '#94A3B8' }}>ADMINISTRACIÓN</p>
            <p style={{ fontWeight: '600', fontSize: '0.88rem' }}>{user?.nombre}</p>
            <p style={{ fontSize: '0.75rem', color: '#A78BFA' }}>{user?.rol}</p>
          </div>
          <button onClick={handleLogout} className="btn-logout">
            <FaSignOutAlt /> Cerrar sesión
          </button>
          <p style={{ fontSize: '0.72rem', color: '#64748B', paddingLeft: '0.7rem' }}>
            LIBRIS - Administración
          </p>
        </div>
      </aside>

      <main className="main-content">
        <div className="topbar">
          <div className="topbar-search">
            <FaSearch color="#64748B" size={14} aria-hidden="true" />
            <input
              type="text"
              placeholder="Buscar en la biblioteca..."
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
            />
          </div>
          <div className="topbar-admin-right">
            <button type="button" className="topbar-icon-btn" aria-label="Notificaciones">
              <FaBell size={15} />
            </button>
            <div className="topbar-user-pill">
              <span className="avatar-circle notranslate" translate="no">{initials}</span>
              <span>{user?.nombre || 'Admin'}</span>
              <FaChevronDown size={11} color="#94A3B8" />
            </div>
          </div>
        </div>

        <div className="content-padding">
          {tab === 'dashboard' && <TabDashboard setTab={setTab} />}
          {tab === 'libros' && <TabLibros globalSearch={globalSearch} />}
          {tab === 'prestamos' && <TabPrestamos globalSearch={globalSearch} />}
          {tab === 'usuarios' && <TabUsuarios globalSearch={globalSearch} />}
        </div>
      </main>
    </div>
  );
};

export default AdminPanel;

/* ---------- TAB 0: Dashboard ---------- */
function TabDashboard({ setTab }) {
  const [stats, setStats] = useState({ libros: 0, prestamosActivos: 0, usuarios: 0 });
  const [actividad, setActividad] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const [resLibros, resPrestamos, resUsuarios] = await Promise.all([
          apiClient.get('/books'),
          apiClient.get('/loans/books'),
          apiClient.get('/users')
        ]);
        const activos = resPrestamos.data.filter((p) => p.estatus === 'PRESTADO').length;
        setStats({
          libros: resLibros.data.length,
          prestamosActivos: activos,
          usuarios: resUsuarios.data.length
        });
        setActividad(resPrestamos.data.slice(0, 5));
      } catch (e) {
        console.error('Error al cargar resumen:', e);
      }
    })();
  }, []);

  return (
    <div>
      <div className="header-title">
        <p className="eyebrow">GESTIÓN DE BIBLIOTECA</p>
        <h2>Panel administrativo</h2>
        <p>Resumen general de la biblioteca</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-line" />
          <div>
            <h2>{stats.libros}</h2>
            <p>Libros registrados</p>
            <span>Total del catálogo</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-line" />
          <div>
            <h2>{stats.prestamosActivos < 10 ? `0${stats.prestamosActivos}` : stats.prestamosActivos}</h2>
            <p>Préstamos Activos</p>
            <span>Libros prestados</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-line" />
          <div>
            <h2>{stats.usuarios}</h2>
            <p>Usuarios Registrados</p>
            <span>Cuentas de Biblioteca</span>
          </div>
        </div>
      </div>

      <div className="dashboard-split">
        <div className="surface-card" style={{ marginBottom: 0 }}>
          <h3 className="surface-card-title">Actividad Reciente</h3>
          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Usuarios</th>
                  <th>Libro</th>
                  <th>Actividad</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {actividad.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                      Sin actividad reciente.
                    </td>
                  </tr>
                ) : (
                  actividad.map((p) => (
                    <tr key={p.loanId}>
                      <td style={{ fontWeight: 600 }}>{p.usuario}</td>
                      <td>{p.libro}</td>
                      <td>
                        <span className={`status ${p.estatus === 'PRESTADO' ? 'prestado' : 'available'}`}>
                          {p.estatus}
                        </span>
                      </td>
                      <td>{p.fechaPrestamo || p.fechaDevolucionEstimada}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <p className="view-count">Últimos movimientos registrados en esta vista.</p>
        </div>

        <div className="surface-card" style={{ marginBottom: 0 }}>
          <h3 className="surface-card-title">Accesos rápidos</h3>
          <div className="quick-actions-stack">
            <button type="button" className="quick-action-btn primary" onClick={() => setTab('libros')}>
              <strong>+ Registrar libro</strong>
              <span>Amplía el catálogo de la biblioteca</span>
            </button>
            <button type="button" className="quick-action-btn" onClick={() => setTab('prestamos')}>
              <strong>Ver préstamos</strong>
              <span>Consulta solicitudes y devoluciones</span>
            </button>
            <button type="button" className="quick-action-btn" onClick={() => setTab('usuarios')}>
              <strong>Gestionar usuarios</strong>
              <span>Administra las cuentas de biblioteca</span>
            </button>
          </div>
        </div>
      </div>

      <div className="surface-card" style={{ marginBottom: 0 }}>
        <h3 className="surface-card-title">Tu biblioteca, organizada</h3>
        <div className="steps-grid">
          <div className="step-item">
            <h4>01 Catálogo</h4>
            <p>Registra y consulta los libros.</p>
          </div>
          <div className="step-item">
            <h4>02 Préstamos</h4>
            <p>Revisa las solicitudes de lectura.</p>
          </div>
          <div className="step-item">
            <h4>03 Devoluciones</h4>
            <p>Da seguimiento a cada préstamo.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- TAB 1: Libros ---------- */
function TabLibros({ globalSearch = '' }) {
  const [libros, setLibros] = useState([]);
  const [resumen, setResumen] = useState({ prestamosActivos: 0, usuarios: 0 });
  const [form, setForm] = useState({ isbn: '', titulo: '', autor: '', categoria: '', stockTotal: 1 });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('');
  const [pagina, setPagina] = useState(1);
  const porPagina = 8;

  const cargar = async () => {
    const { data } = await apiClient.get('/books');
    setLibros(data);
  };

  useEffect(() => {
    cargar();
    (async () => {
      try {
        const [resP, resU] = await Promise.all([apiClient.get('/loans/books'), apiClient.get('/users')]);
        setResumen({
          prestamosActivos: resP.data.filter((p) => p.estatus === 'PRESTADO').length,
          usuarios: resU.data.length
        });
      } catch {
        // Mantiene funcionamiento si no cargan métricas secundarias
      }
    })();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editId) {
        await apiClient.put(`/books/${editId}`, {
          titulo: form.titulo,
          autor: form.autor,
          stockTotal: Number(form.stockTotal)
        });
      } else {
        await apiClient.post('/books', { ...form, stockTotal: Number(form.stockTotal) });
      }
      setForm({ isbn: '', titulo: '', autor: '', categoria: '', stockTotal: 1 });
      setEditId(null);
      setShowForm(false);
      await cargar();
    } catch (e) {
      alert(e.response?.data?.message || 'Error al guardar libro');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (libro) => {
    setEditId(libro.id);
    setForm({
      isbn: libro.isbn || '',
      titulo: libro.titulo,
      autor: libro.autor,
      categoria: libro.categoria || '',
      stockTotal: libro.stockTotal || libro.stockDisponible
    });
    setShowForm(true);
  };

  const query = normalizar(search || globalSearch);
  const categorias = [...new Set(libros.map((l) => l.categoria).filter(Boolean))];
  const librosFiltrados = libros.filter((l) => {
    const matchText =
      !query ||
      normalizar(l.titulo).includes(query) ||
      normalizar(l.autor).includes(query) ||
      normalizar(l.isbn).includes(query) ||
      normalizar(l.categoria).includes(query);
    const matchCat = categoriaFiltro === '' || normalizar(l.categoria) === normalizar(categoriaFiltro);
    return matchText && matchCat;
  });

  const totalPaginas = Math.max(1, Math.ceil(librosFiltrados.length / porPagina));
  const paginaActual = Math.min(pagina, totalPaginas);
  const librosVisibles = librosFiltrados.slice((paginaActual - 1) * porPagina, paginaActual * porPagina);

  return (
    <div>
      <div className="page-header-row">
        <div className="page-header-title-wrap">
          <div className="page-header-icon"><FaBookOpen /></div>
          <div className="header-title" style={{ marginBottom: 0 }}>
            <h2>{editId ? 'Editar libro' : 'Gestión de libros'}</h2>
            <p>Administra el catálogo de la biblioteca. Registra nuevos ejemplares y controla el inventario.</p>
          </div>
        </div>
        <button
          type="button"
          className="btn-primary"
          style={{ width: 'auto' }}
          onClick={() => {
            if (editId) {
              setEditId(null);
              setForm({ isbn: '', titulo: '', autor: '', categoria: '', stockTotal: 1 });
            }
            setShowForm(!showForm);
          }}
        >
          <FaPlus size={12} /> Registrar libro
        </button>
      </div>

      {(showForm || editId) && (
        <div className="admin-form-card">
          <h3>{editId ? 'Editando libro' : 'Registrar nuevo libro'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="input-group">
                <label>ISBN</label>
                <input name="isbn" value={form.isbn} onChange={handleChange} required disabled={!!editId} />
              </div>
              <div className="input-group">
                <label>Título</label>
                <input name="titulo" value={form.titulo} onChange={handleChange} required />
              </div>
              <div className="input-group">
                <label>Autor</label>
                <input name="autor" value={form.autor} onChange={handleChange} required />
              </div>
              <div className="input-group">
                <label>Categoría</label>
                <input name="categoria" value={form.categoria} onChange={handleChange} />
              </div>
              <div className="input-group">
                <label>Stock Total</label>
                <input type="number" name="stockTotal" value={form.stockTotal} onChange={handleChange} min="1" required />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setEditId(null);
                  setShowForm(false);
                  setForm({ isbn: '', titulo: '', autor: '', categoria: '', stockTotal: 1 });
                }}
              >
                Cancelar
              </button>
              <button className="btn-primary" style={{ width: 'auto' }} disabled={loading}>
                {loading ? 'Guardando...' : editId ? 'Actualizar Libro' : 'Registrar Libro'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="filters">
        <div className="filters-left">
          <div className="filter-search-box">
            <FaSearch color="#64748B" size={13} />
            <input
              placeholder="Buscar por título, autor, ISBN o categoría..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPagina(1);
              }}
            />
          </div>
          <select
            className="filter-select"
            value={categoriaFiltro}
            onChange={(e) => {
              setCategoriaFiltro(e.target.value);
              setPagina(1);
            }}
          >
            <option value="">Todas las categorías</option>
            {categorias.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Portada</th>
              <th>Título</th>
              <th>Autor</th>
              <th>ISBN</th>
              <th>Categoría</th>
              <th>Stock total</th>
              <th>Disponibles</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {librosVisibles.map((l) => (
              <tr key={l.id}>
                <td>
                  <img
                    src={obtenerPortada(l.titulo)}
                    alt={l.titulo}
                    width="42"
                    height="58"
                    className="table-book-thumb"
                  />
                </td>
                <td style={{ fontWeight: '600' }}>{l.titulo}</td>
                <td>{l.autor}</td>
                <td>{l.isbn || 'N/A'}</td>
                <td><span className="category-pill">{l.categoria || 'General'}</span></td>
                <td>{l.stockTotal ?? l.stockDisponible}</td>
                <td>
                  <span className={`status ${l.stockDisponible > 0 ? 'available' : 'unavailable'}`}>
                    {l.stockDisponible}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    onClick={() => handleEdit(l)}
                    style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: '600' }}
                  >
                    Editar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="table-footer-meta">
        <span>{librosVisibles.length} de {librosFiltrados.length} libros en esta vista</span>
        <div className="pagination-pills">
          <button
            type="button"
            className="page-pill"
            disabled={paginaActual <= 1}
            onClick={() => setPagina(paginaActual - 1)}
          >
            ‹
          </button>
          <span className="page-pill active">{paginaActual}</span>
          <button
            type="button"
            className="page-pill"
            disabled={paginaActual >= totalPaginas}
            onClick={() => setPagina(paginaActual + 1)}
          >
            ›
          </button>
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: 0 }}>
        <div className="stat-card">
          <div>
            <h2>{libros.length}</h2>
            <p>Libros registrados</p>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <h2>{resumen.prestamosActivos < 10 ? `0${resumen.prestamosActivos}` : resumen.prestamosActivos}</h2>
            <p>Préstamos activos</p>
          </div>
        </div>
        <div className="stat-card">
          <div>
            <h2>{resumen.usuarios}</h2>
            <p>Usuarios registrados</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- TAB 2: Préstamos ---------- */
function TabPrestamos({ globalSearch = '' }) {
  const [prestamos, setPrestamos] = useState([]);
  const [obs, setObs] = useState({});
  const [search, setSearch] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('PRESTADO');
  const [selectedLoan, setSelectedLoan] = useState(null);

  const cargar = async () => {
    const { data } = await apiClient.get('/loans/books');
    setPrestamos(data);
  };
  useEffect(() => {
    cargar();
  }, []);

  const handleReturn = async (id) => {
    try {
      await apiClient.patch(`/loans/books/${id}/return`, { observaciones: obs[id] || '' });
      setSelectedLoan(null);
      await cargar();
      alert('Devolución registrada');
    } catch (e) {
      alert(e.response?.data?.message || 'Error al devolver');
    }
  };

  const query = normalizar(search || globalSearch);
  const prestamosFiltrados = prestamos.filter((p) => {
    const matchText =
      !query ||
      normalizar(p.usuario).includes(query) ||
      normalizar(p.libro).includes(query);
    const matchStatus = estadoFiltro === '' || p.estatus === estadoFiltro;
    return matchText && matchStatus;
  });

  return (
    <div>
      <div className="page-header-row">
        <div className="page-header-title-wrap">
          <div className="page-header-icon"><FaClipboardList /></div>
          <div className="header-title" style={{ marginBottom: 0 }}>
            <h2>Control de préstamos</h2>
            <p>Gestiona los préstamos activos y registra devoluciones.</p>
          </div>
        </div>
        <button
          type="button"
          className="btn-primary"
          style={{ width: 'auto' }}
          disabled={!selectedLoan}
          onClick={() => selectedLoan && handleReturn(selectedLoan.loanId)}
        >
          Registrar devolución
        </button>
      </div>

      <div className="filters">
        <div className="filters-left">
          <div className="filter-search-box">
            <FaSearch color="#64748B" size={13} />
            <input
              placeholder="Buscar por usuario o libro..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="filter-select"
            value={estadoFiltro}
            onChange={(e) => setEstadoFiltro(e.target.value)}
          >
            <option value="PRESTADO">Préstamos activos</option>
            <option value="">Todos los estados</option>
            <option value="DEVUELTO">Devueltos</option>
          </select>
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Libro</th>
              <th>Fecha Límite</th>
              <th>Estado</th>
              <th>Observaciones</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {prestamosFiltrados.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  No hay préstamos para mostrar.
                </td>
              </tr>
            ) : (
              prestamosFiltrados.map((p) => {
                const initials = (p.usuario || 'US').slice(0, 2).toUpperCase();
                const isSelected = selectedLoan?.loanId === p.loanId;
                return (
                  <tr key={p.loanId} className={isSelected ? 'row-selected' : ''}>
                    <td>
                      <div className="table-user-cell">
                        <span className="avatar-circle notranslate" translate="no" style={{ width: '30px', height: '30px', fontSize: '0.7rem' }}>
                          {initials}
                        </span>
                        <span style={{ fontWeight: '600' }}>{p.usuario}</span>
                      </div>
                    </td>
                    <td>{p.libro}</td>
                    <td>{p.fechaDevolucionEstimada}</td>
                    <td>
                      <span className={`status ${p.estatus === 'PRESTADO' ? 'prestado' : 'available'}`}>
                        {p.estatus}
                      </span>
                    </td>
                    <td>
                      {p.estatus === 'PRESTADO' ? (
                        <input
                          placeholder="Ej. entregado en buen estado"
                          value={obs[p.loanId] || ''}
                          onChange={(e) => setObs({ ...obs, [p.loanId]: e.target.value })}
                          style={{
                            width: '100%',
                            padding: '0.48rem 0.7rem',
                            borderRadius: '8px',
                            border: '1px solid var(--border)',
                            background: 'var(--bg-input)',
                            color: 'white'
                          }}
                        />
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>{p.observaciones || '—'}</span>
                      )}
                    </td>
                    <td>
                      {p.estatus === 'PRESTADO' ? (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            type="button"
                            className="btn-primary"
                            style={{ padding: '0.48rem 0.9rem', fontSize: '0.8rem', width: 'auto' }}
                            onClick={() => handleReturn(p.loanId)}
                          >
                            Registrar devolución
                          </button>
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ padding: '0.45rem 0.75rem', fontSize: '0.78rem' }}
                            onClick={() => setSelectedLoan(p)}
                          >
                            Seleccionar
                          </button>
                        </div>
                      ) : (
                        <span className="btn-secondary" style={{ padding: '0.42rem 0.85rem', fontSize: '0.78rem', cursor: 'default' }}>
                          Devuelto
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="return-panel">
        <div className="return-panel-info">
          <span className="info-dot">i</span>
          <div>
            <strong style={{ display: 'block', fontSize: '0.95rem', marginBottom: '0.3rem' }}>
              Registrar devolución
            </strong>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
              Selecciona un préstamo activo en la tabla y confirma la devolución del libro.
            </p>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.45rem' }}>
            Observaciones (opcional)
          </label>
          <textarea
            className="return-textarea"
            placeholder="Estado del libro, incidencias o comentarios..."
            value={selectedLoan ? obs[selectedLoan.loanId] || '' : ''}
            disabled={!selectedLoan}
            onChange={(e) =>
              selectedLoan && setObs({ ...obs, [selectedLoan.loanId]: e.target.value })
            }
          />
        </div>

        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.65rem' }}>
            {selectedLoan ? `${selectedLoan.libro} · ${selectedLoan.usuario}` : 'Sin préstamo seleccionado'}
          </p>
          <button
            type="button"
            className="btn-secondary"
            disabled={!selectedLoan}
            onClick={() => selectedLoan && handleReturn(selectedLoan.loanId)}
          >
            Guardar
          </button>
        </div>
      </div>

      <div className="table-footer-meta">
        <span>{prestamosFiltrados.length} préstamos en esta vista</span>
      </div>
    </div>
  );
}

/* ---------- TAB 3: Usuarios ---------- */
function TabUsuarios({ globalSearch = '' }) {
  const [usuarios, setUsuarios] = useState([]);
  const [search, setSearch] = useState('');
  const [rolFiltro, setRolFiltro] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('');

  const cargar = async () => {
    const { data } = await apiClient.get('/users');
    setUsuarios(data);
  };
  useEffect(() => {
    cargar();
  }, []);

  const handleRoleChange = async (id, rol) => {
    try {
      await apiClient.patch(`/users/${id}/role`, { rol });
      await cargar();
    } catch (e) {
      alert(e.response?.data?.message || 'Error al cambiar rol');
    }
  };

  const handleToggleStatus = async (usuario) => {
    const estaActivo = usuario.activo !== false;
    const nuevoEstado = !estaActivo;
    const accion = nuevoEstado ? 'reactivar' : 'dar de baja';
    if (!window.confirm(`¿Seguro que deseas ${accion} a ${usuario.nombre}?`)) return;

    try {
      await apiClient.patch(`/users/${usuario.id}/status`, { activo: nuevoEstado });
      await cargar();
    } catch (e) {
      alert(e.response?.data?.message || 'Error al cambiar estatus del usuario');
    }
  };

  const query = normalizar(search || globalSearch);
  const filtrados = usuarios.filter((u) => {
    const estaActivo = u.activo !== false;
    const matchText =
      !query ||
      normalizar(u.nombre).includes(query) ||
      normalizar(u.matricula).includes(query);
    const matchRol = rolFiltro === '' || u.rol === rolFiltro;
    const matchEstado =
      estadoFiltro === '' ||
      (estadoFiltro === 'ACTIVO' && estaActivo) ||
      (estadoFiltro === 'INACTIVO' && !estaActivo);
    return matchText && matchRol && matchEstado;
  });

  return (
    <div>
      <div className="page-header-row">
        <div className="page-header-title-wrap">
          <div className="page-header-icon"><FaUsers /></div>
          <div className="header-title" style={{ marginBottom: 0 }}>
            <h2>Gestión de usuarios</h2>
            <p>Administra las cuentas, roles y altas/bajas de los usuarios de la biblioteca.</p>
          </div>
        </div>
      </div>

      <div className="filters">
        <div className="filters-left">
          <div className="filter-search-box">
            <FaSearch color="#64748B" size={13} />
            <input
              placeholder="Buscar por nombre o matrícula..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="filter-select"
            value={rolFiltro}
            onChange={(e) => setRolFiltro(e.target.value)}
          >
            <option value="">Todos los roles</option>
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
          <select
            className="filter-select"
            value={estadoFiltro}
            onChange={(e) => setEstadoFiltro(e.target.value)}
          >
            <option value="">Todos los estados</option>
            <option value="ACTIVO">Activos</option>
            <option value="INACTIVO">Dados de baja</option>
          </select>
        </div>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Matrícula</th>
              <th>Correo electrónico</th>
              <th>Estado</th>
              <th>Rol Actual</th>
              <th>Cambiar Rol</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((u) => {
              const initials = (u.nombre || 'US').slice(0, 2).toUpperCase();
              const estaActivo = u.activo !== false;
              return (
                <tr key={u.id}>
                  <td>
                    <div className="table-user-cell">
                      <span className="avatar-circle notranslate" translate="no" style={{ width: '30px', height: '30px', fontSize: '0.7rem' }}>
                        {initials}
                      </span>
                      <span style={{ fontWeight: '600' }}>{u.nombre}</span>
                    </div>
                  </td>
                  <td>{u.matricula}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{u.email}</td>
                  <td>
                    <span className={`status ${estaActivo ? 'available' : 'unavailable'}`}>
                      {estaActivo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <span className={`status ${u.rol === 'ADMIN' ? 'prestado' : 'role-pill'}`}>
                      {u.rol}
                    </span>
                  </td>
                  <td>
                    <select
                      className="filter-select"
                      style={{ padding: '0.42rem 0.7rem' }}
                      value={u.rol}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                    >
                      <option value="USER">USER</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => handleToggleStatus(u)}
                      style={{
                        padding: '0.42rem 0.75rem',
                        fontSize: '0.78rem',
                        color: estaActivo ? '#F87171' : '#34D399',
                        borderColor: estaActivo ? 'rgba(239, 68, 68, 0.35)' : 'rgba(16, 185, 129, 0.35)'
                      }}
                    >
                      {estaActivo ? 'Dar de baja' : 'Reactivar'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="table-footer-meta">
        <span>Mostrando {filtrados.length} de {usuarios.length} usuarios</span>
      </div>

      <div className="surface-card" style={{ marginBottom: 0 }}>
        <strong style={{ display: 'block', fontSize: '0.92rem', marginBottom: '0.3rem' }}>
          Cuentas y permisos
        </strong>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          Gestiona los permisos de acceso y da de baja o reactiva usuarios desde las acciones de cada fila.
        </p>
      </div>
    </div>
  );
} 