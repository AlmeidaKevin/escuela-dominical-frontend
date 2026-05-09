import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DocenteLayout from '../../layouts/DocenteLayout';
import API from '../../services/api';

export default function DocenteClases() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/docente/classes')
      .then(r => setClasses(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <DocenteLayout title="Mis Clases" subtitle="Grupos asignados">
      {loading ? (
        <p style={styles.empty}>Cargando...</p>
      ) : classes.length === 0 ? (
        <div style={styles.placeholder}>
          <div style={{ fontSize: 60 }}>📚</div>
          <p>No tienes clases asignadas todavía.</p>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>Contacta al administrador para que te asigne un grupo.</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {classes.map(c => (
            <div key={c._id} style={styles.card}>
              <div style={styles.cardIcon}>📚</div>
              <h3 style={styles.cardTitle}>{c.nombre}</h3>
              {c.descripcion && <p style={styles.cardDesc}>{c.descripcion}</p>}
              <div style={styles.cardStat}>
                <span style={styles.statLabel}>Estudiantes</span>
                <span style={styles.statVal}>{c.estudiantes?.length || 0}</span>
              </div>
              <div style={styles.cardActions}>
                <Link to={`/docente/asistencia/${c._id}`} style={styles.actionBtn}>
                  ✓ Registrar asistencia
                </Link>
                <Link to={`/docente/contenido/${c._id}`} style={{ ...styles.actionBtn, background: '#f0fdf4', color: '#15803d', border: '1px solid #86efac' }}>
                  📖 Contenido semanal
                </Link>
              </div>

              {/* Lista de estudiantes */}
              {c.estudiantes?.length > 0 && (
                <div style={styles.studentSection}>
                  <p style={styles.studentLabel}>Estudiantes del grupo:</p>
                  <div style={styles.studentTags}>
                    {c.estudiantes.map(e => (
                      <span key={e._id} style={styles.studentTag}>
                        {e.nombre?.split(' ')[0]}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DocenteLayout>
  );
}

const styles = {
  empty: { color: 'var(--text-muted)', fontSize: 14, padding: '40px 0', textAlign: 'center' },
  placeholder: { textAlign: 'center', padding: '80px 20px', color: 'var(--text-secondary)', fontSize: 15 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 },
  card: { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', padding: 24, boxShadow: 'var(--shadow-sm)' },
  cardIcon: { fontSize: 32, marginBottom: 12 },
  cardTitle: { fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 },
  cardDesc: { fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 },
  cardStat: { display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', marginBottom: 16 },
  statLabel: { fontSize: 13, color: 'var(--text-muted)' },
  statVal: { fontSize: 13, fontWeight: 600 },
  cardActions: { display: 'flex', flexDirection: 'column', gap: 8 },
  actionBtn: { display: 'block', textAlign: 'center', padding: '9px 14px', background: 'var(--accent-soft)', color: 'var(--accent)', border: '1px solid var(--accent-mid)', borderRadius: 'var(--radius-md)', fontSize: 13, fontWeight: 500, textDecoration: 'none' },
  studentSection: { marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border)' },
  studentLabel: { fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 },
  studentTags: { display: 'flex', flexWrap: 'wrap', gap: 6 },
  studentTag: { padding: '3px 10px', background: 'var(--surface-3)', borderRadius: 20, fontSize: 12, color: 'var(--text-secondary)' },
};
