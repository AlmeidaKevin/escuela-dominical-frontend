import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DocenteLayout from '../../layouts/DocenteLayout';
import { useAuth } from '../../context/AuthContext';
import API from '../../services/api';

export default function DocenteDashboard() {
  const { user } = useAuth();
  const [classes, setClasses] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    API.get('/docente/classes').then(r => setClasses(r.data)).catch(console.error);
    API.get('/docente/notifications').then(r => setNotifications(r.data.slice(0, 3))).catch(console.error);
  }, []);

  return (
    <DocenteLayout title={`Hola, ${user?.nombre?.split(' ')[0]} 👋`} subtitle="Panel del docente">
      <div style={styles.statsRow}>
        <div style={styles.statCard}>
          <div style={{ ...styles.statVal, color: 'var(--accent)' }}>{classes.length}</div>
          <div style={styles.statLabel}>Clases asignadas</div>
        </div>
        <div style={styles.statCard}>
          <div style={{ ...styles.statVal, color: '#22c55e' }}>
            {classes.reduce((s, c) => s + (c.estudiantes?.length || 0), 0)}
          </div>
          <div style={styles.statLabel}>Total estudiantes</div>
        </div>
        <div style={styles.statCard}>
          <div style={{ ...styles.statVal, color: '#f59e0b' }}>{notifications.length}</div>
          <div style={styles.statLabel}>Avisos recientes</div>
        </div>
      </div>

      <div style={styles.grid2}>
        {/* Mis clases */}
        <div style={styles.panel}>
          <div style={styles.panelHeader}>
            <h3 style={styles.panelTitle}>Mis clases</h3>
            <Link to="/docente/clases" style={styles.seeAll}>Ver todas →</Link>
          </div>
          {classes.length === 0 ? (
            <p style={styles.empty}>No tienes clases asignadas.</p>
          ) : classes.map(c => (
            <div key={c._id} style={styles.classRow}>
              <div style={styles.classIcon}>📚</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500, fontSize: 14 }}>{c.nombre}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.estudiantes?.length || 0} estudiantes</div>
              </div>
              <div style={styles.classLinks}>
                <Link to={`/docente/asistencia/${c._id}`} style={styles.actionLink}>Asistencia</Link>
                <Link to={`/docente/contenido/${c._id}`} style={styles.actionLink}>Contenido</Link>
              </div>
            </div>
          ))}
        </div>

        {/* Avisos del admin */}
        <div style={styles.panel}>
          <div style={styles.panelHeader}>
            <h3 style={styles.panelTitle}>Avisos del administrador</h3>
            <Link to="/docente/notificaciones" style={styles.seeAll}>Ver todos →</Link>
          </div>
          {notifications.length === 0 ? (
            <p style={styles.empty}>No hay avisos por ahora.</p>
          ) : notifications.map((n, i) => (
            <div key={i} style={styles.notifRow}>
              <div style={styles.notifDot} />
              <div>
                <div style={{ fontSize: 14, color: 'var(--text-primary)' }}>{n.mensaje}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                  {new Date(n.fecha).toLocaleDateString('es-ES')}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DocenteLayout>
  );
}

const styles = {
  statsRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 },
  statCard: { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', padding: '20px 22px', boxShadow: 'var(--shadow-sm)' },
  statVal: { fontFamily: 'var(--font-display)', fontSize: 36, fontWeight: 600, lineHeight: 1.1, marginBottom: 4 },
  statLabel: { fontSize: 13, color: 'var(--text-secondary)' },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  panel: { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', padding: '22px 24px', boxShadow: 'var(--shadow-sm)' },
  panelHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  panelTitle: { fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 600 },
  seeAll: { fontSize: 12, color: 'var(--accent)', textDecoration: 'none' },
  empty: { color: 'var(--text-muted)', fontSize: 13 },
  classRow: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' },
  classIcon: { fontSize: 20 },
  classLinks: { display: 'flex', gap: 8 },
  actionLink: { fontSize: 12, color: 'var(--accent)', textDecoration: 'none', padding: '3px 8px', background: 'var(--accent-soft)', borderRadius: 20 },
  notifRow: { display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)', alignItems: 'flex-start' },
  notifDot: { width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', marginTop: 5, flexShrink: 0 },
};
