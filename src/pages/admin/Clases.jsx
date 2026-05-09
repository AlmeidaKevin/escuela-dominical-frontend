import { useEffect, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import API from '../../services/api';

const emptyForm = { nombre: '', descripcion: '', docente: '' };

function Modal({ title, onClose, wide, children }) {
  return (
    <div style={styles.overlay}>
      <div style={{ ...styles.modal, ...(wide ? { width: 600 } : {}) }}>
        <div style={styles.modalHeader}>
          <h3 style={styles.modalTitle}>{title}</h3>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function Clases() {
  const [classes, setClasses]   = useState([]);
  const [docentes, setDocentes] = useState([]);
  const [allNinos, setAllNinos] = useState([]);
  const [form, setForm]         = useState(emptyForm);
  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal]       = useState(false);
  const [showStudents, setShowStudents] = useState(false);
  const [studentClass, setStudentClass] = useState(null);
  const [checkedIds, setCheckedIds]     = useState([]);
  const [loading, setSaving_]           = useState(true);
  const [saving, setSaving]             = useState(false);

  const fetchData = async () => {
    try {
      const [c, u] = await Promise.all([API.get('/admin/classes'), API.get('/admin/users')]);
      setClasses(c.data);
      setDocentes(u.data.filter(u => u.rol === 'docente'));
      setAllNinos(u.data.filter(u => u.rol === 'niño'));
    } catch (e) { console.error(e); }
    finally { setSaving_(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => { setSelected(null); setForm(emptyForm); setShowModal(true); };
  const openEdit   = (c) => { setSelected(c); setForm({ nombre: c.nombre, descripcion: c.descripcion || '', docente: c.docente?._id || '' }); setShowModal(true); };

  const openStudents = (c) => {
    setStudentClass(c);
    setCheckedIds(c.estudiantes?.map(e => e._id || e) || []);
    setShowStudents(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (selected) await API.put(`/admin/classes/${selected._id}`, form);
      else await API.post('/admin/classes', form);
      setShowModal(false);
      fetchData();
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const handleSaveStudents = async () => {
    setSaving(true);
    try {
      await API.put(`/admin/classes/${studentClass._id}/students`, { estudiantes: checkedIds });
      setShowStudents(false);
      fetchData();
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar esta clase?')) return;
    await API.delete(`/admin/classes/${id}`);
    fetchData();
  };

  const toggleNino = (id) => {
    setCheckedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const getDocenteName = (docente) => {
    if (!docente) return 'Sin asignar';
    return typeof docente === 'object' ? docente.nombre : (docentes.find(d => d._id === docente)?.nombre || '—');
  };

  return (
    <AdminLayout title="Clases" subtitle="Gestión de grupos">
      <div style={styles.toolbar}>
        <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{classes.length} clases registradas</span>
        <button onClick={openCreate} style={styles.primaryBtn}>+ Nueva clase</button>
      </div>

      <div style={styles.grid}>
        {classes.length === 0 ? (
          <p style={styles.empty}>No hay clases registradas.</p>
        ) : classes.map(c => (
          <div key={c._id} style={styles.card}>
            <div style={styles.cardTop}>
              <div style={styles.classIcon}>📚</div>
              <div style={styles.cardActions}>
                <button onClick={() => openEdit(c)} style={styles.iconBtn} title="Editar">✏️</button>
                <button onClick={() => handleDelete(c._id)} style={styles.iconBtnDanger} title="Eliminar">🗑</button>
              </div>
            </div>
            <h3 style={styles.className}>{c.nombre}</h3>
            {c.descripcion && <p style={styles.classDesc}>{c.descripcion}</p>}
            <div style={styles.classInfo}>
              <span style={styles.infoLabel}>Docente</span>
              <span style={styles.infoValue}>{getDocenteName(c.docente)}</span>
            </div>
            <div style={styles.classInfo}>
              <span style={styles.infoLabel}>Estudiantes</span>
              <span style={styles.infoValue}>{c.estudiantes?.length || 0}</span>
            </div>
            <button onClick={() => openStudents(c)} style={styles.studentsBtn}>
              👥 Gestionar estudiantes
            </button>
          </div>
        ))}
      </div>

      {/* Modal crear/editar clase */}
      {showModal && (
        <Modal title={selected ? 'Editar clase' : 'Nueva clase'} onClose={() => setShowModal(false)}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Nombre de la clase</label>
            <input value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} placeholder="Ej: Grupo Primaria A" style={styles.input} />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Descripción (opcional)</label>
            <input value={form.descripcion} onChange={e => setForm({ ...form, descripcion: e.target.value })} placeholder="Ej: Niños de 6 a 9 años" style={styles.input} />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Docente asignado</label>
            <select value={form.docente} onChange={e => setForm({ ...form, docente: e.target.value })} style={styles.input}>
              <option value="">Sin asignar</option>
              {docentes.map(d => <option key={d._id} value={d._id}>{d.nombre}</option>)}
            </select>
          </div>
          <div style={styles.modalFooter}>
            <button onClick={() => setShowModal(false)} style={styles.cancelBtn}>Cancelar</button>
            <button onClick={handleSave} disabled={saving} style={styles.primaryBtn}>
              {saving ? 'Guardando...' : selected ? 'Actualizar' : 'Crear clase'}
            </button>
          </div>
        </Modal>
      )}

      {/* Modal asignación de estudiantes */}
      {showStudents && studentClass && (
        <Modal title={`Estudiantes — ${studentClass.nombre}`} onClose={() => setShowStudents(false)} wide>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
            Selecciona los niños que pertenecen a esta clase.
          </p>

          {allNinos.length === 0 ? (
            <p style={styles.empty}>No hay niños registrados todavía.</p>
          ) : (
            <>
              <div style={styles.studentSearch}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  {checkedIds.length} de {allNinos.length} seleccionados
                </span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => setCheckedIds(allNinos.map(n => n._id))} style={styles.ghostBtn}>Todos</button>
                  <button onClick={() => setCheckedIds([])} style={styles.ghostBtn}>Ninguno</button>
                </div>
              </div>
              <div style={styles.studentList}>
                {allNinos.map(n => {
                  const checked = checkedIds.includes(n._id);
                  return (
                    <div key={n._id} onClick={() => toggleNino(n._id)}
                      style={{ ...styles.studentRow, ...(checked ? styles.studentRowActive : {}) }}>
                      <div style={{ ...styles.checkbox, ...(checked ? styles.checkboxChecked : {}) }}>
                        {checked && '✓'}
                      </div>
                      <div style={styles.studentAvatar}>{n.nombre?.charAt(0).toUpperCase()}</div>
                      <div>
                        <div style={{ fontWeight: 500, fontSize: 14 }}>{n.nombre}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{n.email}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <div style={styles.modalFooter}>
            <button onClick={() => setShowStudents(false)} style={styles.cancelBtn}>Cancelar</button>
            <button onClick={handleSaveStudents} disabled={saving} style={styles.primaryBtn}>
              {saving ? 'Guardando...' : 'Guardar asignación'}
            </button>
          </div>
        </Modal>
      )}
    </AdminLayout>
  );
}

const styles = {
  toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  primaryBtn: { padding: '9px 18px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', fontSize: 14, fontWeight: 500 },
  empty: { color: 'var(--text-muted)', fontSize: 14, padding: '40px 0', gridColumn: '1/-1', textAlign: 'center' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 },
  card: { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', padding: 20, boxShadow: 'var(--shadow-sm)' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  classIcon: { fontSize: 28 },
  cardActions: { display: 'flex', gap: 6 },
  iconBtn: { background: 'var(--surface-3)', border: 'none', borderRadius: 'var(--radius-sm)', padding: '4px 8px', fontSize: 13, cursor: 'pointer' },
  iconBtnDanger: { background: 'var(--danger-soft)', border: 'none', borderRadius: 'var(--radius-sm)', padding: '4px 8px', fontSize: 13, cursor: 'pointer' },
  className: { fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 },
  classDesc: { fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 },
  classInfo: { display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '6px 0', borderBottom: '1px solid var(--border)' },
  infoLabel: { color: 'var(--text-muted)' },
  infoValue: { fontWeight: 500 },
  studentsBtn: { width: '100%', marginTop: 14, padding: '8px', background: 'var(--accent-soft)', border: '1px solid var(--accent-mid)', borderRadius: 'var(--radius-md)', fontSize: 13, color: 'var(--accent)', fontWeight: 500, cursor: 'pointer' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 },
  modal: { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', padding: '28px 32px', width: 440, boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 600 },
  closeBtn: { background: 'none', border: 'none', fontSize: 16, color: 'var(--text-muted)', padding: 4 },
  formGroup: { marginBottom: 16 },
  label: { display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 6 },
  input: { width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 14, color: 'var(--text-primary)', background: 'var(--surface)', outline: 'none' },
  modalFooter: { display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 },
  cancelBtn: { padding: '9px 18px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 14, color: 'var(--text-secondary)' },
  studentSearch: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  ghostBtn: { padding: '5px 12px', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 12, color: 'var(--text-secondary)', cursor: 'pointer' },
  studentList: { maxHeight: 340, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 8 },
  studentRow: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', cursor: 'pointer', transition: 'all 0.1s' },
  studentRowActive: { borderColor: 'var(--accent)', background: 'var(--accent-soft)' },
  checkbox: { width: 20, height: 20, borderRadius: 6, border: '2px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 },
  checkboxChecked: { background: 'var(--accent)', borderColor: 'var(--accent)', color: '#fff' },
  studentAvatar: { width: 30, height: 30, borderRadius: '50%', background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, flexShrink: 0 },
};
