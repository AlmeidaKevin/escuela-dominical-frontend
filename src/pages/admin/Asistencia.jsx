import { useEffect, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import API from '../../services/api';

export default function Asistencia() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    API.get('/admin/classes').then(res => setClasses(res.data)).catch(console.error);
  }, []);

  useEffect(() => {
    if (!selectedClass) { setStudents([]); setAttendance({}); return; }
    setLoading(true);
    const found = classes.find(c => c._id === selectedClass);
    if (found?.estudiantes) {
      // Could be populated objects or IDs — fetch users to get names
      API.get('/admin/users').then(res => {
        const allUsers = res.data;
        const ids = found.estudiantes.map(e => (typeof e === 'object' ? e._id : e));
        const list = allUsers.filter(u => ids.includes(u._id));
        setStudents(list);
        const init = {};
        list.forEach(s => { init[s._id] = true; });
        setAttendance(init);
      }).catch(console.error).finally(() => setLoading(false));
    } else {
      setStudents([]);
      setLoading(false);
    }
  }, [selectedClass]);

  const toggle = (id) => {
    setAttendance(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const selectAll = (val) => {
    const next = {};
    students.forEach(s => { next[s._id] = val; });
    setAttendance(next);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await Promise.all(
        students.map(s =>
          API.post('/admin/attendance', {
            clase: selectedClass,
            estudiante: s._id,
            fecha: date,
            presente: attendance[s._id] ?? false,
          })
        )
      );
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const presentCount = Object.values(attendance).filter(Boolean).length;
  const absentCount = students.length - presentCount;

  return (
    <AdminLayout title="Asistencia" subtitle="Registro de presencia">
      <div style={styles.configRow}>
        <div style={styles.field}>
          <label style={styles.label}>Clase</label>
          <select
            value={selectedClass}
            onChange={e => setSelectedClass(e.target.value)}
            style={styles.select}
          >
            <option value="">Selecciona una clase...</option>
            {classes.map(c => (
              <option key={c._id} value={c._id}>{c.nombre}</option>
            ))}
          </select>
        </div>
        <div style={styles.field}>
          <label style={styles.label}>Fecha</label>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            style={styles.select}
          />
        </div>
      </div>

      {selectedClass && (
        <>
          {students.length > 0 && (
            <div style={styles.summaryRow}>
              <div style={styles.summaryCard}>
                <span style={{ ...styles.dot, background: 'var(--success)' }} />
                <span><strong>{presentCount}</strong> presentes</span>
              </div>
              <div style={styles.summaryCard}>
                <span style={{ ...styles.dot, background: 'var(--danger)' }} />
                <span><strong>{absentCount}</strong> ausentes</span>
              </div>
              <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                <button onClick={() => selectAll(true)} style={styles.ghostBtn}>Todos presentes</button>
                <button onClick={() => selectAll(false)} style={styles.ghostBtn}>Todos ausentes</button>
              </div>
            </div>
          )}

          <div style={styles.panel}>
            {loading ? (
              <p style={styles.empty}>Cargando estudiantes...</p>
            ) : students.length === 0 ? (
              <p style={styles.empty}>Esta clase no tiene estudiantes asignados.</p>
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr>
                    {['Estudiante', 'Estado', 'Asistencia'].map(h => (
                      <th key={h} style={styles.th}>{h}</th>
                    ))}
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
                          <span style={{
                            ...styles.badge,
                            background: presente ? 'var(--success-soft)' : 'var(--danger-soft)',
                            color: presente ? '#15803d' : 'var(--danger)',
                          }}>
                            {presente ? '✓ Presente' : '✗ Ausente'}
                          </span>
                        </td>
                        <td style={styles.td}>
                          <button
                            onClick={() => toggle(s._id)}
                            style={{
                              ...styles.toggleBtn,
                              background: presente ? 'var(--success)' : 'var(--surface-3)',
                              color: presente ? '#fff' : 'var(--text-secondary)',
                            }}
                          >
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
              {saved && (
                <span style={styles.savedMsg}>✓ Asistencia guardada correctamente</span>
              )}
              <button onClick={handleSave} disabled={saving} style={styles.primaryBtn}>
                {saving ? 'Guardando...' : 'Guardar asistencia'}
              </button>
            </div>
          )}
        </>
      )}
    </AdminLayout>
  );
}

const styles = {
  configRow: {
    display: 'flex',
    gap: 16,
    marginBottom: 24,
  },
  field: { flex: 1 },
  label: {
    display: 'block',
    fontSize: 12,
    fontWeight: 500,
    color: 'var(--text-secondary)',
    marginBottom: 6,
    letterSpacing: '0.03em',
  },
  select: {
    width: '100%',
    padding: '10px 14px',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    fontSize: 14,
    background: 'var(--surface)',
    outline: 'none',
    color: 'var(--text-primary)',
  },
  summaryRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  summaryCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '8px 14px',
    fontSize: 14,
  },
  dot: {
    display: 'inline-block',
    width: 8,
    height: 8,
    borderRadius: '50%',
  },
  ghostBtn: {
    padding: '7px 14px',
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    fontSize: 13,
    color: 'var(--text-secondary)',
  },
  panel: {
    background: 'var(--surface)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--border)',
    boxShadow: 'var(--shadow-sm)',
    overflow: 'hidden',
  },
  empty: {
    color: 'var(--text-muted)',
    fontSize: 14,
    textAlign: 'center',
    padding: '36px',
  },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: {
    textAlign: 'left',
    fontSize: 11,
    fontWeight: 500,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    padding: '14px 20px',
    borderBottom: '1px solid var(--border)',
    background: 'var(--surface-2)',
  },
  td: {
    padding: '13px 20px',
    fontSize: 14,
    borderBottom: '1px solid var(--border)',
    color: 'var(--text-primary)',
  },
  userCell: { display: 'flex', alignItems: 'center', gap: 10 },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 13,
    fontWeight: 600,
  },
  badge: {
    display: 'inline-block',
    padding: '3px 10px',
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 500,
  },
  toggleBtn: {
    padding: '6px 14px',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    fontSize: 13,
    fontWeight: 500,
    transition: 'all 0.15s',
  },
  saveRow: {
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 16,
    marginTop: 16,
  },
  savedMsg: {
    fontSize: 13,
    color: 'var(--success)',
    fontWeight: 500,
  },
  primaryBtn: {
    padding: '10px 22px',
    background: 'var(--accent)',
    color: '#fff',
    border: 'none',
    borderRadius: 'var(--radius-md)',
    fontSize: 14,
    fontWeight: 500,
  },
};
