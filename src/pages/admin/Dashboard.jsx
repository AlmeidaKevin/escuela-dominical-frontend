import { useEffect, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import API from '../../services/api';

function StatCard({ label, value, sub, color }) {
  return (
    <div style={{ ...styles.card, borderTop: `3px solid ${color}` }}>
      <div style={{ ...styles.cardValue, color }}>{value}</div>
      <div style={styles.cardLabel}>{label}</div>
      {sub && <div style={styles.cardSub}>{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const [users, setUsers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/admin/users'),
      API.get('/admin/classes'),
    ]).then(([u, c]) => {
      setUsers(u.data);
      setClasses(c.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const docentes = users.filter(u => u.rol === 'docente').length;
  const ninos = users.filter(u => u.rol === 'niño').length;
  const admins = users.filter(u => u.rol === 'admin').length;

  const recentUsers = [...users].reverse().slice(0, 5);

  return (
    <AdminLayout title="Dashboard" subtitle="Resumen general">
      {loading ? (
        <div style={styles.loading}>Cargando datos...</div>
      ) : (
        <>
          <div style={styles.statsGrid}>
            <StatCard label="Total usuarios" value={users.length} sub="Registrados en el sistema" color="var(--accent)" />
            <StatCard label="Docentes" value={docentes} sub="Maestros activos" color="#22c55e" />
            <StatCard label="Estudiantes" value={ninos} sub="Niños matriculados" color="#f59e0b" />
            <StatCard label="Clases activas" value={classes.length} sub="Grupos registrados" color="#8b5cf6" />
          </div>

          <div style={styles.grid2}>
            <div style={styles.panel}>
              <h3 style={styles.panelTitle}>Usuarios recientes</h3>
              {recentUsers.length === 0 ? (
                <p style={styles.empty}>No hay usuarios aún.</p>
              ) : (
                <table style={styles.table}>
                  <thead>
                    <tr>
                      {['Nombre', 'Email', 'Rol'].map(h => (
                        <th key={h} style={styles.th}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {recentUsers.map(u => (
                      <tr key={u._id}>
                        <td style={styles.td}>{u.nombre}</td>
                        <td style={{ ...styles.td, color: 'var(--text-secondary)', fontSize: 13 }}>{u.email}</td>
                        <td style={styles.td}>
                          <span style={{ ...styles.badge, ...roleBadge(u.rol) }}>{u.rol}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div style={styles.panel}>
              <h3 style={styles.panelTitle}>Distribución de roles</h3>
              <div style={styles.roleList}>
                {[
                  { label: 'Administradores', count: admins, color: 'var(--accent)', bg: 'var(--accent-soft)' },
                  { label: 'Docentes', count: docentes, color: '#22c55e', bg: '#f0fdf4' },
                  { label: 'Estudiantes', count: ninos, color: '#f59e0b', bg: '#fffbeb' },
                ].map(r => (
                  <div key={r.label} style={styles.roleRow}>
                    <div style={{ ...styles.roleTag, background: r.bg, color: r.color }}>{r.label}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
                      <div style={styles.barBg}>
                        <div style={{
                          ...styles.barFill,
                          width: users.length ? `${(r.count / users.length) * 100}%` : '0%',
                          background: r.color,
                        }} />
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 500, minWidth: 20 }}>{r.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
}

function roleBadge(rol) {
  const map = {
    admin: { background: 'var(--accent-soft)', color: 'var(--accent)' },
    docente: { background: '#f0fdf4', color: '#15803d' },
    niño: { background: '#fffbeb', color: '#92400e' },
  };
  return map[rol] || {};
}

const styles = {
  loading: { color: 'var(--text-muted)', padding: '40px 0', textAlign: 'center' },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 16,
    marginBottom: 28,
  },
  card: {
    background: 'var(--surface)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--border)',
    padding: '20px 22px',
    boxShadow: 'var(--shadow-sm)',
  },
  cardValue: {
    fontFamily: 'var(--font-display)',
    fontSize: 36,
    fontWeight: 600,
    lineHeight: 1.1,
    marginBottom: 4,
  },
  cardLabel: {
    fontSize: 14,
    fontWeight: 500,
    color: 'var(--text-primary)',
  },
  cardSub: {
    fontSize: 12,
    color: 'var(--text-muted)',
    marginTop: 2,
  },
  grid2: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 16,
  },
  panel: {
    background: 'var(--surface)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--border)',
    padding: '22px 24px',
    boxShadow: 'var(--shadow-sm)',
  },
  panelTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: 15,
    fontWeight: 600,
    marginBottom: 16,
    color: 'var(--text-primary)',
  },
  empty: { color: 'var(--text-muted)', fontSize: 13 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: {
    textAlign: 'left',
    fontSize: 11,
    fontWeight: 500,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    padding: '0 0 10px',
    borderBottom: '1px solid var(--border)',
  },
  td: {
    padding: '10px 0',
    fontSize: 14,
    borderBottom: '1px solid var(--border)',
    color: 'var(--text-primary)',
  },
  badge: {
    display: 'inline-block',
    padding: '2px 10px',
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 500,
  },
  roleList: { display: 'flex', flexDirection: 'column', gap: 16 },
  roleRow: { display: 'flex', alignItems: 'center', gap: 12 },
  roleTag: {
    fontSize: 12,
    fontWeight: 500,
    padding: '4px 12px',
    borderRadius: 20,
    whiteSpace: 'nowrap',
    minWidth: 110,
    textAlign: 'center',
  },
  barBg: {
    flex: 1,
    height: 6,
    background: 'var(--surface-3)',
    borderRadius: 99,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 99,
    transition: 'width 0.4s ease',
  },
};
