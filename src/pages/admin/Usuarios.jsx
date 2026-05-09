import { useEffect, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import API from '../../services/api';

const emptyForm = { nombre: '', email: '', rol: 'docente' };

function Modal({ title, onClose, children }) {
  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.modalHeader}>
          <h3 style={styles.modalTitle}>{title}</h3>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function roleBadge(rol) {
  return { admin: { background: 'var(--accent-soft)', color: 'var(--accent)' }, docente: { background: '#f0fdf4', color: '#15803d' }, niño: { background: '#fffbeb', color: '#92400e' } }[rol] || {};
}

export default function Usuarios() {
  const [users, setUsers]   = useState([]);
  const [form, setForm]     = useState(emptyForm);
  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [search, setSearch]     = useState('');
  const [filterRol, setFilterRol] = useState('todos');
  const [msg, setMsg] = useState('');

  const fetchUsers = async () => {
    try { const res = await API.get('/admin/users'); setUsers(res.data); }
    catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const openCreate = () => { setSelected(null); setForm(emptyForm); setShowModal(true); };
  const openEdit   = (u) => { setSelected(u); setForm({ nombre: u.nombre, email: u.email, rol: u.rol }); setShowModal(true); };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (selected) {
        await API.put(`/admin/users/${selected._id}`, form);
        setMsg('Usuario actualizado correctamente.');
      } else {
        const res = await API.post('/admin/users', form);
        setMsg(res.data.msg || 'Usuario creado. Se envió correo con credenciales.');
      }
      setShowModal(false);
      fetchUsers();
      setTimeout(() => setMsg(''), 5000);
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este usuario?')) return;
    await API.delete(`/admin/users/${id}`);
    fetchUsers();
  };

  const handleResetPass = async (id, email) => {
    if (!window.confirm(`¿Resetear contraseña de ${email}? Se enviará un correo con una nueva temporal.`)) return;
    const res = await API.put(`/admin/users/${id}/reset-password`);
    setMsg(res.data.msg);
    setTimeout(() => setMsg(''), 5000);
  };

  const filtered = users.filter(u => {
    const matchSearch = u.nombre.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRol = filterRol === 'todos' || u.rol === filterRol;
    return matchSearch && matchRol;
  });

  return (
    <AdminLayout title="Usuarios" subtitle="Gestión de personas">
      {msg && <div style={styles.msgBanner}>{msg}</div>}
      <div style={styles.toolbar}>
        <input placeholder="Buscar..." value={search} onChange={e => setSearch(e.target.value)} style={styles.searchInput} />
        <select value={filterRol} onChange={e => setFilterRol(e.target.value)} style={styles.select}>
          <option value="todos">Todos los roles</option>
          <option value="admin">Admin</option>
          <option value="docente">Docente</option>
          <option value="niño">Niño</option>
        </select>
        <button onClick={openCreate} style={styles.primaryBtn}>+ Nuevo usuario</button>
      </div>

      <div style={styles.panel}>
        {loading ? <p style={styles.empty}>Cargando...</p> : filtered.length === 0 ? <p style={styles.empty}>No se encontraron usuarios.</p> : (
          <table style={styles.table}>
            <thead>
              <tr>{['Usuario', 'Email', 'Rol', 'Estado', 'Acciones'].map(h => <th key={h} style={styles.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u._id}>
                  <td style={styles.td}>
                    <div style={styles.userCell}>
                      <div style={styles.avatar}>{u.nombre?.charAt(0).toUpperCase()}</div>
                      <div>
                        <div style={{ fontWeight: 500 }}>{u.nombre}</div>
                        {u.mustChangePassword && <div style={styles.pendingBadge}>⏳ Pendiente activar</div>}
                      </div>
                    </div>
                  </td>
                  <td style={{ ...styles.td, color: 'var(--text-secondary)' }}>{u.email}</td>
                  <td style={styles.td}><span style={{ ...styles.badge, ...roleBadge(u.rol) }}>{u.rol}</span></td>
                  <td style={styles.td}><span style={{ ...styles.badge, background: u.activo ? '#f0fdf4' : '#fee2e2', color: u.activo ? '#15803d' : 'var(--danger)' }}>{u.activo ? 'Activo' : 'Inactivo'}</span></td>
                  <td style={styles.td}>
                    <div style={styles.actions}>
                      <button onClick={() => openEdit(u)} style={styles.editBtn}>Editar</button>
                      <button onClick={() => handleResetPass(u._id, u.email)} style={styles.resetBtn}>Resetear clave</button>
                      <button onClick={() => handleDelete(u._id)} style={styles.deleteBtn}>Eliminar</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <Modal title={selected ? 'Editar usuario' : 'Nuevo usuario'} onClose={() => setShowModal(false)}>
          {!selected && <div style={styles.infoBox}>📧 Se generará una contraseña temporal y se enviará al correo del usuario.</div>}
          <div style={styles.formGroup}>
            <label style={styles.label}>Nombre completo</label>
            <input value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} placeholder="Ej: Juan Pérez" style={styles.input} />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Correo electrónico</label>
            <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="correo@ejemplo.com" style={styles.input} />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label}>Rol</label>
            <select value={form.rol} onChange={e => setForm({ ...form, rol: e.target.value })} style={styles.input}>
              <option value="docente">Docente</option>
              <option value="niño">Niño</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div style={styles.modalFooter}>
            <button onClick={() => setShowModal(false)} style={styles.cancelBtn}>Cancelar</button>
            <button onClick={handleSave} disabled={saving} style={styles.primaryBtn}>
              {saving ? 'Guardando...' : selected ? 'Actualizar' : 'Crear y enviar correo'}
            </button>
          </div>
        </Modal>
      )}
    </AdminLayout>
  );
}

const styles = {
  msgBanner: { background: '#f0fdf4', color: '#15803d', border: '1px solid #86efac', borderRadius: 'var(--radius-md)', padding: '12px 16px', fontSize: 14, marginBottom: 16 },
  toolbar: { display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center' },
  searchInput: { flex: 1, padding: '9px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 14, background: 'var(--surface)', outline: 'none', color: 'var(--text-primary)' },
  select: { padding: '9px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 14, background: 'var(--surface)', outline: 'none', color: 'var(--text-primary)' },
  primaryBtn: { padding: '9px 18px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', fontSize: 14, fontWeight: 500, whiteSpace: 'nowrap' },
  panel: { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' },
  empty: { color: 'var(--text-muted)', padding: 32, textAlign: 'center', fontSize: 14 },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '14px 20px', borderBottom: '1px solid var(--border)', background: 'var(--surface-2)' },
  td: { padding: '13px 20px', fontSize: 14, borderBottom: '1px solid var(--border)', color: 'var(--text-primary)' },
  userCell: { display: 'flex', alignItems: 'center', gap: 10 },
  avatar: { width: 32, height: 32, borderRadius: '50%', background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, flexShrink: 0 },
  pendingBadge: { fontSize: 10, color: '#92400e', marginTop: 2 },
  badge: { display: 'inline-block', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500 },
  actions: { display: 'flex', gap: 6, flexWrap: 'wrap' },
  editBtn: { padding: '5px 10px', background: 'var(--surface-3)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 },
  resetBtn: { padding: '5px 10px', background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 'var(--radius-sm)', fontSize: 12, color: '#92400e', fontWeight: 500 },
  deleteBtn: { padding: '5px 10px', background: 'var(--danger-soft)', border: '1px solid #fca5a5', borderRadius: 'var(--radius-sm)', fontSize: 12, color: 'var(--danger)', fontWeight: 500 },
  infoBox: { background: 'var(--accent-soft)', color: 'var(--accent)', borderRadius: 'var(--radius-md)', padding: '10px 14px', fontSize: 13, marginBottom: 20 },
  formGroup: { marginBottom: 16 },
  label: { display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 6 },
  input: { width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 14, color: 'var(--text-primary)', background: 'var(--surface)', outline: 'none' },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 },
  modal: { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', padding: '28px 32px', width: 440, boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 600 },
  closeBtn: { background: 'none', border: 'none', fontSize: 16, color: 'var(--text-muted)', padding: 4 },
  modalFooter: { display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 },
  cancelBtn: { padding: '9px 18px', background: 'transparent', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 14, color: 'var(--text-secondary)' },
};
