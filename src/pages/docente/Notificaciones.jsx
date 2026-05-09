import { useEffect, useState } from 'react';
import DocenteLayout from '../../layouts/DocenteLayout';
import API from '../../services/api';

export default function DocenteNotificaciones() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/docente/notifications')
      .then(r => setNotifications(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <DocenteLayout title="Avisos" subtitle="Comunicados del administrador">
      <div style={styles.panel}>
        {loading ? (
          <p style={styles.empty}>Cargando avisos...</p>
        ) : notifications.length === 0 ? (
          <div style={styles.placeholder}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🔔</div>
            <p>No hay avisos publicados por el administrador.</p>
          </div>
        ) : (
          <div style={styles.list}>
            {notifications.map((n, i) => (
              <div key={n._id || i} style={styles.item}>
                <div style={styles.itemIcon}>🔔</div>
                <div style={styles.itemBody}>
                  <p style={styles.itemMsg}>{n.mensaje}</p>
                  <div style={styles.itemMeta}>
                    <span>{n.autor?.nombre || 'Administrador'}</span>
                    <span>·</span>
                    <span>{formatDate(n.fecha)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DocenteLayout>
  );
}

const styles = {
  panel: { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' },
  empty: { color: 'var(--text-muted)', fontSize: 14, textAlign: 'center', padding: 40 },
  placeholder: { textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)', fontSize: 15 },
  list: { display: 'flex', flexDirection: 'column' },
  item: { display: 'flex', gap: 16, padding: '18px 24px', borderBottom: '1px solid var(--border)' },
  itemIcon: { fontSize: 20, flexShrink: 0, marginTop: 2 },
  itemBody: { flex: 1 },
  itemMsg: { fontSize: 15, color: 'var(--text-primary)', lineHeight: 1.6, marginBottom: 6 },
  itemMeta: { display: 'flex', gap: 6, fontSize: 12, color: 'var(--text-muted)' },
};
