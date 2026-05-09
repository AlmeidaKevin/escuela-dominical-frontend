import { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      await API.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.msg || 'Error al enviar el correo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.icon}>🔐</div>
        <h2 style={styles.title}>Recuperar contraseña</h2>

        {sent ? (
          <>
            <div style={styles.successBox}>
              ✓ Si el correo está registrado, recibirás un enlace en breve.
            </div>
            <Link to="/login" style={styles.backLink}>← Volver al inicio de sesión</Link>
          </>
        ) : (
          <>
            <p style={styles.sub}>
              Ingresa tu correo y te enviaremos un enlace para restablecer tu contraseña.
            </p>
            {error && <div style={styles.errorBox}>{error}</div>}
            <div style={styles.field}>
              <label style={styles.label}>Correo electrónico</label>
              <input type="email" placeholder="correo@ejemplo.com" value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                style={styles.input} />
            </div>
            <button onClick={handleSubmit} disabled={loading || !email}
              style={{ ...styles.btn, opacity: (!email || loading) ? 0.6 : 1 }}>
              {loading ? 'Enviando...' : 'Enviar enlace de recuperación'}
            </button>
            <div style={{ marginTop: 16, textAlign: 'center' }}>
              <Link to="/login" style={styles.link}>← Volver al inicio de sesión</Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--surface-2)' },
  card: { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', padding: '40px 36px', width: '100%', maxWidth: 400, boxShadow: 'var(--shadow-md)', textAlign: 'center' },
  icon: { fontSize: 40, marginBottom: 16 },
  title: { fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 600, marginBottom: 8 },
  sub: { fontSize: 14, color: 'var(--text-muted)', marginBottom: 24, lineHeight: 1.6 },
  errorBox: { background: 'var(--danger-soft)', color: 'var(--danger)', border: '1px solid #fca5a5', borderRadius: 'var(--radius-md)', padding: '10px 14px', fontSize: 13, marginBottom: 16 },
  successBox: { background: 'var(--success-soft)', color: '#15803d', border: '1px solid #86efac', borderRadius: 'var(--radius-md)', padding: '14px', fontSize: 14, marginBottom: 24 },
  field: { marginBottom: 18, textAlign: 'left' },
  label: { display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 6 },
  input: { width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 14, color: 'var(--text-primary)', background: 'var(--surface)', outline: 'none' },
  btn: { width: '100%', padding: 12, background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', fontSize: 14, fontWeight: 500 },
  link: { fontSize: 13, color: 'var(--accent)' },
  backLink: { fontSize: 14, color: 'var(--accent)', display: 'inline-block', marginTop: 8 },
};
