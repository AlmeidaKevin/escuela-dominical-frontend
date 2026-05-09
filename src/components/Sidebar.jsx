import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const adminNavItems = [
  { to: '/admin',                label: 'Dashboard',      icon: '⊞', end: true },
  { to: '/admin/usuarios',       label: 'Usuarios',       icon: '👤' },
  { to: '/admin/clases',         label: 'Clases',         icon: '📚' },
  { to: '/admin/asistencia',     label: 'Asistencia',     icon: '✓' },
  { to: '/admin/notificaciones', label: 'Notificaciones', icon: '🔔' },
  { to: '/admin/reportes',       label: 'Reportes',       icon: '📊' },
];

export default function Sidebar({ navItems = adminNavItems, perfilPath = '/admin/perfil' }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const initials = user?.nombre
    ? user.nombre.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '??';

  return (
    <aside style={styles.sidebar}>
      <div style={styles.logo}>
        <span style={styles.logoIcon}>✦</span>
        <div>
          <div style={styles.logoName}>Iglesia Verbo</div>
          <div style={styles.logoSub}>Escuela Dominical</div>
        </div>
      </div>

      <nav style={styles.nav}>
        <p style={styles.navLabel}>Menú principal</p>
        {navItems.map(item => (
          <NavLink key={item.to} to={item.to} end={item.end}
            style={({ isActive }) => ({ ...styles.navItem, ...(isActive ? styles.navItemActive : {}) })}>
            <span style={styles.navIcon}>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div style={styles.footer}>
        {/* Usuario actual con datos reales */}
        <NavLink to={perfilPath} style={({ isActive }) => ({
          ...styles.adminBadge,
          ...(isActive ? { background: 'var(--accent-soft)', borderRadius: 'var(--radius-md)' } : {}),
        })}>
          <div style={styles.avatar}>{initials}</div>
          <div style={{ overflow: 'hidden' }}>
            <div style={styles.userName}>{user?.nombre || 'Usuario'}</div>
            <div style={styles.userEmail}>{user?.email || ''}</div>
          </div>
        </NavLink>
        <button onClick={handleLogout} style={styles.logoutBtn}>Cerrar sesión</button>
      </div>
    </aside>
  );
}

const styles = {
  sidebar: { width: 'var(--sidebar-width)', minHeight: '100vh', background: 'var(--surface)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, zIndex: 100 },
  logo: { display: 'flex', alignItems: 'center', gap: 10, padding: '24px 20px 20px', borderBottom: '1px solid var(--border)' },
  logoIcon: { fontSize: 24, color: 'var(--accent)' },
  logoName: { fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.2 },
  logoSub: { fontSize: 11, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' },
  nav: { flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 2 },
  navLabel: { fontSize: 10, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '4px 8px 10px' },
  navItem: { display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)', fontSize: 14, fontWeight: 400, transition: 'all 0.15s', textDecoration: 'none' },
  navItemActive: { background: 'var(--accent-soft)', color: 'var(--accent)', fontWeight: 500 },
  navIcon: { fontSize: 15, width: 20, textAlign: 'center' },
  footer: { padding: '16px', borderTop: '1px solid var(--border)' },
  adminBadge: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, padding: '8px', textDecoration: 'none', cursor: 'pointer' },
  avatar: { width: 34, height: 34, borderRadius: '50%', background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, flexShrink: 0 },
  userName: { fontWeight: 500, fontSize: 13, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  userEmail: { color: 'var(--text-muted)', fontSize: 11, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  logoutBtn: { width: '100%', padding: 8, background: 'transparent', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)', fontSize: 13 },
};
