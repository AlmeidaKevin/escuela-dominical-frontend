import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await API.post('/auth/login', form);
      const { token, user } = res.data;
      login(token, user);

      if (user.mustChangePassword) {
        navigate('/cambiar-contrasena');
      } else if (user.rol === 'admin') {
        navigate('/admin');
      } else if (user.rol === 'docente') {
        navigate('/docente');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.msg || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.left}>
        <div style={styles.brand}>
          <span style={styles.brandIcon}>✦</span>
          <div>
            <div style={styles.brandName}>Iglesia Verbo</div>
            <div style={styles.brandSub}>Escuela Dominical</div>
          </div>
        </div>
        <div style={styles.tagline}>
          <h1 style={styles.headline}>Sistema de<br />Gestión Escolar</h1>
          <p style={styles.desc}>Administra docentes, estudiantes, clases y asistencia desde un solo lugar.</p>
        </div>
        <div style={styles.decorDot1} />
        <div style={styles.decorDot2} />
      </div>

      <div style={styles.right}>
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>Iniciar sesión</h2>
          <p style={styles.cardSub}>Ingresa tus credenciales para continuar</p>

          {error && <div style={styles.errorBox}>{error}</div>}

          <div style={styles.field}>
            <label style={styles.label}>Correo electrónico</label>
            <input type="email" placeholder="correo@ejemplo.com" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              style={styles.input} />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Contraseña</label>
            <input type="password" placeholder="••••••••" value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              style={styles.input} />
          </div>

          <div style={{ textAlign: 'right', marginBottom: 20 }}>
            <Link to="/recuperar" style={styles.link}>¿Olvidaste tu contraseña?</Link>
          </div>

          <button onClick={handleLogin} disabled={loading}
            style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Ingresando...' : 'Ingresar al sistema'}
          </button>

          <div style={{ marginTop: 20, textAlign: 'center' }}>
            <Link to="/" style={styles.link}>← Volver a la página principal</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { display: 'flex', minHeight: '100vh' },
  left: { flex: 1, background: 'var(--primary)', padding: '40px 48px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', overflow: 'hidden' },
  brand: { display: 'flex', alignItems: 'center', gap: 10 },
  brandIcon: { fontSize: 28, color: 'var(--accent)' },
  brandName: { fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600, color: '#fff', lineHeight: 1.2 },
  brandSub: { fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em' },
  tagline: { paddingBottom: 60 },
  headline: { fontFamily: 'var(--font-display)', fontSize: 42, fontWeight: 600, color: '#fff', lineHeight: 1.15, marginBottom: 16 },
  desc: { fontSize: 15, color: 'rgba(255,255,255,0.55)', maxWidth: 320, lineHeight: 1.7 },
  decorDot1: { position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: 'rgba(79,110,247,0.12)', top: -80, right: -80 },
  decorDot2: { position: 'absolute', width: 200, height: 200, borderRadius: '50%', background: 'rgba(79,110,247,0.08)', bottom: 40, left: '60%' },
  right: { width: 460, background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 },
  card: { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', padding: 36, width: '100%', maxWidth: 380, boxShadow: 'var(--shadow-md)' },
  cardTitle: { fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 },
  cardSub: { fontSize: 13, color: 'var(--text-muted)', marginBottom: 28 },
  errorBox: { background: 'var(--danger-soft)', color: 'var(--danger)', border: '1px solid #fca5a5', borderRadius: 'var(--radius-md)', padding: '10px 14px', fontSize: 13, marginBottom: 20 },
  field: { marginBottom: 18 },
  label: { display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 6 },
  input: { width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 14, color: 'var(--text-primary)', background: 'var(--surface)', outline: 'none' },
  btn: { width: '100%', padding: 12, background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', fontSize: 14, fontWeight: 500 },
  link: { fontSize: 13, color: 'var(--accent)', textDecoration: 'none' },
};
