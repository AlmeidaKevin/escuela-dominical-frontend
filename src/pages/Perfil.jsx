import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import AdminLayout from '../layouts/AdminLayout';
import DocenteLayout from '../layouts/DocenteLayout';

export default function Perfil() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ nombre: user?.nombre || '', email: user?.email || '' });
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [msgProfile, setMsgProfile] = useState('');
  const [msgPass, setMsgPass] = useState('');
  const [errProfile, setErrProfile] = useState('');
  const [errPass, setErrPass] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass] = useState(false);

  const Layout = user?.rol === 'admin' ? AdminLayout : DocenteLayout;

  const handleProfileSave = async () => {
    setErrProfile(''); setMsgProfile('');
    setSavingProfile(true);
    try {
      const res = await API.put('/auth/profile', form);
      updateUser({ nombre: res.data.nombre, email: res.data.email });
      setMsgProfile('Perfil actualizado correctamente');
    } catch (err) {
      setErrProfile(err.response?.data?.msg || 'Error al actualizar');
    } finally { setSavingProfile(false); }
  };

  const handlePassSave = async () => {
    setErrPass(''); setMsgPass('');
    if (passForm.newPassword !== passForm.confirm)
      return setErrPass('Las contraseñas no coinciden');
    if (passForm.newPassword.length < 6)
      return setErrPass('Mínimo 6 caracteres');
    setSavingPass(true);
    try {
      await API.put('/auth/change-password', {
        currentPassword: passForm.currentPassword,
        newPassword: passForm.newPassword,
      });
      setMsgPass('Contraseña actualizada correctamente');
      setPassForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      setErrPass(err.response?.data?.msg || 'Error al cambiar contraseña');
    } finally { setSavingPass(false); }
  };

  return (
    <Layout title="Mi Perfil" subtitle="Configuración de cuenta">
      <div style={styles.grid}>
        {/* Datos personales */}
        <div style={styles.panel}>
          <h3 style={styles.panelTitle}>Datos personales</h3>
          {errProfile && <div style={styles.error}>{errProfile}</div>}
          {msgProfile && <div style={styles.success}>{msgProfile}</div>}

          <div style={styles.avatarRow}>
            <div style={styles.avatar}>{user?.nombre?.charAt(0).toUpperCase()}</div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 16 }}>{user?.nombre}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{user?.email}</div>
              <span style={styles.rolBadge}>{user?.rol}</span>
            </div>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Nombre completo</label>
            <input value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} style={styles.input} />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Correo electrónico</label>
            <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} style={styles.input} />
          </div>
          <button onClick={handleProfileSave} disabled={savingProfile} style={styles.btn}>
            {savingProfile ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </div>

        {/* Cambio de contraseña */}
        <div style={styles.panel}>
          <h3 style={styles.panelTitle}>Cambiar contraseña</h3>
          {errPass && <div style={styles.error}>{errPass}</div>}
          {msgPass && <div style={styles.success}>{msgPass}</div>}

          <div style={styles.field}>
            <label style={styles.label}>Contraseña actual</label>
            <input type="password" placeholder="••••••••" value={passForm.currentPassword}
              onChange={e => setPassForm({ ...passForm, currentPassword: e.target.value })} style={styles.input} />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Nueva contraseña</label>
            <input type="password" placeholder="Mínimo 6 caracteres" value={passForm.newPassword}
              onChange={e => setPassForm({ ...passForm, newPassword: e.target.value })} style={styles.input} />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Confirmar nueva contraseña</label>
            <input type="password" placeholder="••••••••" value={passForm.confirm}
              onChange={e => setPassForm({ ...passForm, confirm: e.target.value })} style={styles.input} />
          </div>
          <button onClick={handlePassSave} disabled={savingPass} style={styles.btn}>
            {savingPass ? 'Guardando...' : 'Actualizar contraseña'}
          </button>
        </div>
      </div>
    </Layout>
  );
}

const styles = {
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'start' },
  panel: { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', padding: '24px', boxShadow: 'var(--shadow-sm)' },
  panelTitle: { fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600, marginBottom: 20, color: 'var(--text-primary)' },
  avatarRow: { display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24, padding: '14px', background: 'var(--surface-2)', borderRadius: 'var(--radius-md)' },
  avatar: { width: 50, height: 50, borderRadius: '50%', background: 'var(--accent-soft)', color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700 },
  rolBadge: { display: 'inline-block', marginTop: 4, padding: '2px 10px', background: 'var(--accent-soft)', color: 'var(--accent)', borderRadius: 20, fontSize: 11, fontWeight: 500 },
  error: { background: 'var(--danger-soft)', color: 'var(--danger)', border: '1px solid #fca5a5', borderRadius: 'var(--radius-md)', padding: '10px 14px', fontSize: 13, marginBottom: 16 },
  success: { background: 'var(--success-soft)', color: '#15803d', border: '1px solid #86efac', borderRadius: 'var(--radius-md)', padding: '10px 14px', fontSize: 13, marginBottom: 16 },
  field: { marginBottom: 16 },
  label: { display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 6 },
  input: { width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 14, color: 'var(--text-primary)', background: 'var(--surface)', outline: 'none' },
  btn: { padding: '9px 20px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', fontSize: 14, fontWeight: 500 },
};
