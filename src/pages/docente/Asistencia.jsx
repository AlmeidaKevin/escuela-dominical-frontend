import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import DocenteLayout from '../../layouts/DocenteLayout';
import API from '../../services/api';

export default function DocenteAsistencia() {
  const { id } = useParams();
  const [students, setStudents] = useState([]);
  const [className, setClassName] = useState('');
  const [attendance, setAttendance] = useState({});
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await API.get(`/docente/classes/${id}/students`);
        setStudents(res.data);
        // Obtener nombre de la clase
        const classes = await API.get('/docente/classes');
        const found = classes.data.find(c => c._id === id);
        if (found) setClassName(found.nombre);
        // Init todos presentes
        const init = {};
        res.data.forEach(s => { init[s._id] = true; });
        setAttendance(init);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [id]);

  const toggle = (sid) => setAttendance(prev => ({ ...prev, [sid]: !prev[sid] }));
  const selectAll = (val) => {
    const next = {};
    students.forEach(s => { next[s._id] = val; });
    setAttendance(next);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const registros = students.map(s => ({
        clase: id,
        estudiante: s._id,
        fecha: date,
        presente: attendance[s._id] ?? false,
      }));
      await API.post('/docente/attendance/batch', { registros });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const presentes = Object.values(attendance).filter(Boolean).length;
  const ausentes  = students.length - presentes;

  return (
    <DocenteLayout title="Registro de Asistencia" subtitle={className}>
      <div style={styles.topBar}>
        <Link to="/docente/clases" style={styles.backLink}>← Volver a mis clases</Link>
      </div>

      <div style={styles.configRow}>
        <div style={styles.field}>
          <label style={styles.label}>Fecha de la clase</label>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} style={styles.input} />
        </div>
        {students.length > 0 && (
          <div style={styles.summaryRow}>
            <div style={styles.summaryPill}>
              <span style={{ ...styles.dot, background: '#22c55e' }} />
              <strong>{presentes}</strong> presentes
            </div>
            <div style={styles.summaryPill}>
              <span style={{ ...styles.dot, background: 'var(--danger)' }} />
              <strong>{ausentes}</strong> ausentes
            </div>
            <button onClick={() => selectAll(true)}  style={styles.ghostBtn}>Todos presentes</button>
            <button onClick={() => selectAll(false)} style={styles.ghostBtn}>Todos ausentes</button>
          </div>
        )}
      </div>

      <div style={styles.panel}>
        {loading ? (
          <p style={styles.empty}>Cargando estudiantes...</p>
        ) : students.length === 0 ? (
          <p style={styles.empty}>Esta clase no tiene estudiantes asignados.</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                {['Estudiante', 'Estado', 'Acción'].map(h => <th key={h} style={styles.th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {students.map(s => {
                const presente = attendance[s._id] ?? true;
                return (
                  <tr key={s._id}>
                    <td style={styles.td}>
                      <div style={styles.userCell}>
                        <div style={{ ...styles.avatar, background: presente ? '#dcfce7' : '#fee2e2', color: presente ? '#15803d' : 'var(--danger)' }}>
                          {s.nombre?.charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 500 }}>{s.nombre}</span>
                      </div>
                    </td>
                    <td style={styles.td}>
                      <span style={{ ...styles.badge, background: presente ? 'var(--success-soft)' : 'var(--danger-soft)', color: presente ? '#15803d' : 'var(--danger)' }}>
                        {presente ? '✓ Presente' : '✗ Ausente'}
                      </span>
                    </td>
                    <td style={styles.td}>
                      <button onClick={() => toggle(s._id)}
                        style={{ ...styles.toggleBtn, background: presente ? '#22c55e' : 'var(--surface-3)', color: presente ? '#fff' : 'var(--text-secondary)' }}>
                        {presente ? 'Marcar ausente' : 'Marcar presente'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {students.length > 0 && (
        <div style={styles.saveRow}>
          {saved && <span style={styles.savedMsg}>✓ Asistencia guardada</span>}
          <button onClick={handleSave} disabled={saving} style={styles.primaryBtn}>
            {saving ? 'Guardando...' : 'Guardar asistencia'}
          </button>
        </div>
      )}
    </DocenteLayout>
  );
}

const styles = {
  topBar: { marginBottom: 20 },
  backLink: { fontSize: 13, color: 'var(--accent)', textDecoration: 'none' },
  configRow: { display: 'flex', gap: 16, alignItems: 'flex-end', marginBottom: 20, flexWrap: 'wrap' },
  field: { minWidth: 200 },
  label: { display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 6 },
  input: { padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 14, background: 'var(--surface)', outline: 'none', color: 'var(--text-primary)' },
  summaryRow: { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  summaryPill: { display: 'flex', alignItems: 'center', gap: 6, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '7px 12px', fontSize: 13 },
  dot: { display: 'inline-block', width: 8, height: 8, borderRadius: '50%' },
  ghostBtn: { padding: '7px 12px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' },
  panel: { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' },
  empty: { color: 'var(--text-muted)', fontSize: 14, textAlign: 'center', padding: 36 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '14px 20px', borderBottom: '1px solid var(--border)', background: 'var(--surface-2)' },
  td: { padding: '13px 20px', fontSize: 14, borderBottom: '1px solid var(--border)', color: 'var(--text-primary)' },
  userCell: { display: 'flex', alignItems: 'center', gap: 10 },
  avatar: { width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, flexShrink: 0 },
  badge: { display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500 },
  toggleBtn: { padding: '6px 14px', border: 'none', borderRadius: 'var(--radius-md)', fontSize: 13, fontWeight: 500, cursor: 'pointer' },
  saveRow: { display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 16, marginTop: 16 },
  savedMsg: { fontSize: 13, color: '#15803d', fontWeight: 500 },
  primaryBtn: { padding: '10px 22px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', fontSize: 14, fontWeight: 500, cursor: 'pointer' },
};
