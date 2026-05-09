import { useEffect, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import API from '../../services/api';

export default function Reportes() {
  const [classes, setClasses]   = useState([]);
  const [selected, setSelected] = useState('');
  const [report, setReport]     = useState([]);
  const [loading, setLoading]   = useState(false);

  useEffect(() => {
    API.get('/admin/classes').then(r => setClasses(r.data)).catch(console.error);
  }, []);

  const fetchReport = async (id) => {
    setSelected(id);
    if (!id) { setReport([]); return; }
    setLoading(true);
    try {
      const res = await API.get(`/admin/attendance/report/${id}`);
      setReport(res.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const avg = report.length ? Math.round(report.reduce((s, r) => s + r.porcentaje, 0) / report.length) : 0;

  return (
    <AdminLayout title="Reportes" subtitle="Estadísticas de asistencia">
      <div style={styles.toolbar}>
        <div style={styles.field}>
          <label style={styles.label}>Seleccionar clase</label>
          <select value={selected} onChange={e => fetchReport(e.target.value)} style={styles.select}>
            <option value="">Elige una clase...</option>
            {classes.map(c => <option key={c._id} value={c._id}>{c.nombre}</option>)}
          </select>
        </div>
      </div>

      {selected && (
        <>
          {/* Resumen */}
          <div style={styles.summaryGrid}>
            <div style={styles.summaryCard}>
              <div style={{ ...styles.summaryVal, color: 'var(--accent)' }}>{report.length}</div>
              <div style={styles.summaryLabel}>Estudiantes</div>
            </div>
            <div style={styles.summaryCard}>
              <div style={{ ...styles.summaryVal, color: '#22c55e' }}>{avg}%</div>
              <div style={styles.summaryLabel}>Asistencia promedio</div>
            </div>
            <div style={styles.summaryCard}>
              <div style={{ ...styles.summaryVal, color: '#f59e0b' }}>
                {report.filter(r => r.porcentaje >= 75).length}
              </div>
              <div style={styles.summaryLabel}>Con ≥75% asistencia</div>
            </div>
            <div style={styles.summaryCard}>
              <div style={{ ...styles.summaryVal, color: 'var(--danger)' }}>
                {report.filter(r => r.porcentaje < 50).length}
              </div>
              <div style={styles.summaryLabel}>Con &lt;50% asistencia</div>
            </div>
          </div>

          <div style={styles.panel}>
            {loading ? (
              <p style={styles.empty}>Cargando reporte...</p>
            ) : report.length === 0 ? (
              <p style={styles.empty}>No hay registros de asistencia para esta clase.</p>
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr>{['Estudiante', 'Clases totales', 'Presencias', 'Ausencias', 'Porcentaje'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {[...report].sort((a, b) => b.porcentaje - a.porcentaje).map(r => (
                    <tr key={r.estudiante._id}>
                      <td style={styles.td}>
                        <div style={styles.userCell}>
                          <div style={styles.avatar}>{r.estudiante.nombre?.charAt(0).toUpperCase()}</div>
                          <span style={{ fontWeight: 500 }}>{r.estudiante.nombre}</span>
                        </div>
                      </td>
                      <td style={{ ...styles.td, textAlign: 'center' }}>{r.total}</td>
                      <td style={{ ...styles.td, textAlign: 'center', color: '#15803d', fontWeight: 500 }}>{r.presentes}</td>
                      <td style={{ ...styles.td, textAlign: 'center', color: 'var(--danger)', fontWeight: 500 }}>{r.total - r.presentes}</td>
                      <td style={styles.td}>
                        <div style={styles.barRow}>
                          <div style={styles.barBg}>
                            <div style={{ ...styles.barFill, width: `${r.porcentaje}%`, background: r.porcentaje >= 75 ? '#22c55e' : r.porcentaje >= 50 ? '#f59e0b' : 'var(--danger)' }} />
                          </div>
                          <span style={{ fontSize: 13, fontWeight: 600, minWidth: 36 }}>{r.porcentaje}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {!selected && (
        <div style={styles.placeholder}>
          <div style={{ fontSize: 60, marginBottom: 16 }}>📊</div>
          <p style={{ fontSize: 16, color: 'var(--text-secondary)' }}>Selecciona una clase para ver su reporte de asistencia</p>
        </div>
      )}
    </AdminLayout>
  );
}

const styles = {
  toolbar: { marginBottom: 24 },
  field: { maxWidth: 360 },
  label: { display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 6 },
  select: { width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 14, background: 'var(--surface)', outline: 'none', color: 'var(--text-primary)' },
  summaryGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 20 },
  summaryCard: { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', padding: '18px 20px', boxShadow: 'var(--shadow-sm)', textAlign: 'center' },
  summaryVal: { fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 600, lineHeight: 1.1, marginBottom: 4 },
  summaryLabel: { fontSize: 13, color: 'var(--text-secondary)' },
  panel: { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' },
  empty: { color: 'var(--text-muted)', padding: 32, textAlign: 'center', fontSize: 14 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '14px 20px', borderBottom: '1px solid var(--border)', background: 'var(--surface-2)' },
  td: { padding: '13px 20px', fontSize: 14, borderBottom: '1px solid var(--border)', color: 'var(--text-primary)' },
  userCell: { display: 'flex', alignItems: 'center', gap: 10 },
  avatar: { width: 30, height: 30, borderRadius: '50%', background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, flexShrink: 0 },
  barRow: { display: 'flex', alignItems: 'center', gap: 10 },
  barBg: { flex: 1, height: 8, background: 'var(--surface-3)', borderRadius: 99, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 99, transition: 'width 0.4s' },
  placeholder: { textAlign: 'center', padding: '80px 20px', color: 'var(--text-muted)' },
};
