import { useEffect, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import API from '../../services/api';

export default function Notificaciones() {
  const [notifications, setNotifications] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchNotifs = async () => {
    try {
      const res = await API.get('/admin/notifications');
      setNotifications(res.data.reverse());
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchNotifs(); }, []);

  const handleSend = async () => {
    if (!mensaje.trim()) return;
    setSaving(true);
    try {
      await API.post('/admin/notifications', { mensaje });
      setMensaje('');
      fetchNotifs();
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('es-ES', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  };

  return (
    <AdminLayout title="Notificaciones" subtitle="Comunicados">
      <div style={styles.grid}>
        {/* Compose panel */}
        <div style={styles.composePanel}>
          <h3 style={styles.panelTitle}>Nuevo comunicado</h3>
          <p style={styles.panelSub}>
            Envía un mensaje que quedará registrado en el sistema para todos los usuarios.
          </p>
          <textarea
            value={mensaje}
            onChange={e => setMensaje(e.target.value)}
            placeholder="Escribe el mensaje aquí..."
            rows={6}
            style={styles.textarea}
          />
          <div style={styles.composeFooter}>
            <span style={styles.charCount}>{mensaje.length} caracteres</span>
            <button
              onClick={handleSend}
              disabled={saving || !mensaje.trim()}
              style={{
                ...styles.primaryBtn,
                opacity: !mensaje.trim() ? 0.5 : 1,
              }}
            >
              {saving ? 'Enviando...' : '🔔 Publicar notificación'}
            </button>
          </div>
        </div>

        {/* History panel */}
        <div style={styles.historyPanel}>
          <h3 style={styles.panelTitle}>Historial</h3>
          {loading ? (
            <p style={styles.empty}>Cargando...</p>
          ) : notifications.length === 0 ? (
            <p style={styles.empty}>No hay notificaciones aún.</p>
          ) : (
            <div style={styles.list}>
              {notifications.map((n, i) => (
                <div key={n._id || i} style={styles.notifItem}>
                  <div style={styles.notifIcon}>🔔</div>
                  <div style={styles.notifBody}>
                    <p style={styles.notifMsg}>{n.mensaje}</p>
                    <span style={styles.notifDate}>{formatDate(n.fecha)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

const styles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1.2fr',
    gap: 20,
    alignItems: 'start',
  },
  composePanel: {
    background: 'var(--surface)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--border)',
    padding: '24px',
    boxShadow: 'var(--shadow-sm)',
  },
  historyPanel: {
    background: 'var(--surface)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--border)',
    padding: '24px',
    boxShadow: 'var(--shadow-sm)',
    maxHeight: 600,
    overflowY: 'auto',
  },
  panelTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: 16,
    fontWeight: 600,
    marginBottom: 6,
    color: 'var(--text-primary)',
  },
  panelSub: {
    fontSize: 13,
    color: 'var(--text-muted)',
    marginBottom: 20,
    lineHeight: 1.6,
  },
  textarea: {
    width: '100%',
    padding: '12px 14px',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    fontSize: 14,
    color: 'var(--text-primary)',
    background: 'var(--surface-2)',
    outline: 'none',
    resize: 'vertical',
    lineHeight: 1.6,
    fontFamily: 'var(--font-body)',
  },
  composeFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
  },
  charCount: {
    fontSize: 12,
    color: 'var(--text-muted)',
  },
  primaryBtn: {
    padding: '9px 18px',
    background: 'var(--accent)',
    color: '#fff',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    fontSize: 14,
    fontWeight: 500,
  },
  empty: {
    color: 'var(--text-muted)',
    fontSize: 13,
    textAlign: 'center',
    padding: '24px 0',
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  notifItem: {
    display: 'flex',
    gap: 12,
    padding: '14px',
    background: 'var(--surface-2)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
  },
  notifIcon: {
    fontSize: 18,
    flexShrink: 0,
    marginTop: 2,
  },
  notifBody: { flex: 1 },
  notifMsg: {
    fontSize: 14,
    color: 'var(--text-primary)',
    lineHeight: 1.5,
    marginBottom: 6,
  },
  notifDate: {
    fontSize: 11,
    color: 'var(--text-muted)',
    fontWeight: 500,
  },
};
