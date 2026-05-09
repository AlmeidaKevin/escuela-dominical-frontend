import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';

export default function ChangePassword() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isForced = user?.mustChangePassword;

  const handleSubmit = async () => {
    setError('');
    if (form.newPassword !== form.confirm)
      return setError('Las contraseñas no coinciden');
    if (form.newPassword.length < 6)
      return setError('La contraseña debe tener al menos 6 caracteres');

    setLoading(true);
    try {
      await API.put('/auth/change-password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      updateUser({ mustChangePassword: false });

      if (user.rol === 'admin') navigate('/admin');
      else navigate('/docente');
    } catch (err) {
      setError(err.response?.data?.msg || 'Error al cambiar la contraseña');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.icon}>🔐</div>
        <h2 style={styles.title}>
          {isForced ? 'Crea tu contraseña' : 'Cambiar contraseña'}
        </h2>
        <p style={styles.sub}>
          {isForced
            ? `Bienvenido/a ${user?.nombre?.split(' ')[0]}. Por seguridad debes establecer tu propia contraseña antes de continuar.`
            : 'Ingresa tu contraseña actual y la nueva que deseas usar.'}
        </p>

        {error && <div style={styles.errorBox}>{error}</div>}

        <div style={styles.field}>
          <label style={styles.label}>
            {isForced ? 'Contraseña temporal (recibida por correo)' : 'Contraseña actual'}
          </label>
          <input type="password" placeholder="••••••••" value={form.currentPassword}
            onChange={e => setForm({ ...form, currentPassword: e.target.value })}
            style={styles.input} />
        </div>
        <div style={styles.field}>
          <label style={styles.label}>Nueva contraseña</label>
          <input type="password" placeholder="Mínimo 6 caracteres" value={form.newPassword}
            onChange={e => setForm({ ...form, newPassword: e.target.value })}
            style={styles.input} />
        </div>
        <div style={styles.field}>
          <label style={styles.label}>Confirmar nueva contraseña</label>
          <input type="password" placeholder="••••••••" value={form.confirm}
            onChange={e => setForm({ ...form, confirm: e.target.value })}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            style={styles.input} />
        </div>

        <button onClick={handleSubmit} disabled={loading}
          style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }}>
          {loading ? 'Guardando...' : 'Guardar nueva contraseña'}
        </button>

        {!isForced && (
          <div style={{ marginTop: 12, textAlign: 'center' }}>
            <button onClick={() => navigate(-1)} style={styles.cancelBtn}>Cancelar</button>
          </div>
        )}

        {isForced && (
          <div style={{ marginTop: 12, textAlign: 'center' }}>
            <button onClick={logout} style={styles.logoutLink}>Cerrar sesión</button>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--surface-2)' },
  card: { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', padding: '40px 36px', width: '100%', maxWidth: 420, boxShadow: 'var(--shadow-md)', textAlign: 'center' },
  icon: { fontSize: 40, marginBottom: 16 },
  title: { fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 600, marginBottom: 8 },
  sub: { fontSize: 14, color: 'var(--text-muted)', marginBottom: 28, lineHeight: 1.6 },
  errorBox: { background: 'var(--danger-soft)', color: 'var(--danger)', border: '1px solid #fca5a5', borderRadius: 'var(--radius-md)', padding: '10px 14px', fontSize: 13, marginBottom: 16 },
  field: { marginBottom: 16, textAlign: 'left' },
  label: { display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 6 },
  input: { width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 14, color: 'var(--text-primary)', background: 'var(--surface)', outline: 'none' },
  btn: { width: '100%', padding: 12, background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', fontSize: 14, fontWeight: 500 },
  cancelBtn: { background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: 13, cursor: 'pointer' },
  logoutLink: { background: 'none', border: 'none', color: 'var(--danger)', fontSize: 13, cursor: 'pointer' },
};
