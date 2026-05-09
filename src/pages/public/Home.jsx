import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../services/api';

export default function Home() {
  const [classes, setClasses] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [selected, setSelected] = useState(null);
  const [content, setContent] = useState(null);
  const [loadingContent, setLoadingContent] = useState(false);

  useEffect(() => {
    API.get('/public/classes').then(r => setClasses(r.data)).catch(console.error);
    API.get('/public/notifications').then(r => setNotifications(r.data)).catch(console.error);
  }, []);

  const handleSelectClass = async (c) => {
    if (selected?._id === c._id) { setSelected(null); setContent(null); return; }
    setSelected(c);
    setLoadingContent(true);
    try {
      const res = await API.get(`/public/classes/${c._id}/content`);
      setContent(res.data);
    } catch { setContent(null); }
    finally { setLoadingContent(false); }
  };

  const emotions = ['😊', '🤔', '😴', '🙏', '🎉', '❤️'];
  const [emotion, setEmotion] = useState(null);

  return (
    <div style={styles.page}>
      {/* Navbar */}
      <nav style={styles.navbar}>
        <div style={styles.navBrand}>
          <span style={styles.navIcon}>✦</span>
          <div>
            <div style={styles.navName}>Iglesia Verbo</div>
            <div style={styles.navSub}>Escuela Dominical</div>
          </div>
        </div>
        <Link to="/login" style={styles.loginBtn}>Iniciar sesión</Link>
      </nav>

      {/* Hero */}
      <section style={styles.hero}>
        <div style={styles.heroContent}>
          <div style={styles.heroBadge}>📖 Semana actual</div>
          <h1 style={styles.heroTitle}>¡Bienvenidos a la<br />Escuela Dominical!</h1>
          <p style={styles.heroDesc}>
            Aquí puedes ver el tema de esta semana, el versículo para memorizar
            y las actividades de tu clase.
          </p>
        </div>
        <div style={styles.heroDecor}>📚</div>
      </section>

      <div style={styles.container}>

        {/* Avisos globales */}
        {notifications.length > 0 && (
          <section style={styles.section}>
            <h2 style={styles.sectionTitle}>📢 Avisos importantes</h2>
            <div style={styles.notifList}>
              {notifications.map((n, i) => (
                <div key={i} style={styles.notifItem}>
                  <span style={styles.notifDot}>•</span>
                  <span>{n.mensaje}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Clases */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>🏫 Selecciona tu clase</h2>
          <div style={styles.classGrid}>
            {classes.length === 0 ? (
              <p style={styles.empty}>No hay clases disponibles esta semana.</p>
            ) : (
              classes.map(c => (
                <button key={c._id} onClick={() => handleSelectClass(c)}
                  style={{ ...styles.classCard, ...(selected?._id === c._id ? styles.classCardActive : {}) }}>
                  <div style={styles.classEmoji}>📚</div>
                  <div style={styles.className}>{c.nombre}</div>
                  {c.descripcion && <div style={styles.classDesc}>{c.descripcion}</div>}
                  <div style={{ ...styles.classArrow, ...(selected?._id === c._id ? { transform: 'rotate(180deg)' } : {}) }}>▼</div>
                </button>
              ))
            )}
          </div>
        </section>

        {/* Contenido de la clase seleccionada */}
        {selected && (
          <section style={styles.section}>
            <h2 style={styles.sectionTitle}>📖 {selected.nombre}</h2>

            {loadingContent ? (
              <div style={styles.loadingCard}>Cargando contenido...</div>
            ) : !content ? (
              <div style={styles.emptyCard}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>😴</div>
                <p>Aún no hay contenido publicado para esta semana.</p>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 6 }}>¡Tu docente lo publicará pronto!</p>
              </div>
            ) : (
              <div style={styles.contentGrid}>
                {content.tema && (
                  <div style={{ ...styles.contentCard, borderTop: '3px solid var(--accent)' }}>
                    <div style={styles.contentLabel}>🎯 Tema de la semana</div>
                    <div style={styles.contentValue}>{content.tema}</div>
                  </div>
                )}
                {content.versiculo && (
                  <div style={{ ...styles.contentCard, borderTop: '3px solid #22c55e' }}>
                    <div style={styles.contentLabel}>📜 Versículo para memorizar</div>
                    <div style={{ ...styles.contentValue, fontStyle: 'italic', color: '#15803d' }}>
                      "{content.versiculo}"
                    </div>
                  </div>
                )}
                {content.explicacion && (
                  <div style={{ ...styles.contentCard, gridColumn: '1 / -1', borderTop: '3px solid #f59e0b' }}>
                    <div style={styles.contentLabel}>💡 Explicación</div>
                    <div style={{ ...styles.contentValue, lineHeight: 1.7 }}>{content.explicacion}</div>
                  </div>
                )}
                {content.actividad && (
                  <div style={{ ...styles.contentCard, gridColumn: '1 / -1', borderTop: '3px solid #8b5cf6' }}>
                    <div style={styles.contentLabel}>✏️ Actividad</div>
                    <div style={{ ...styles.contentValue, lineHeight: 1.7 }}>{content.actividad}</div>
                  </div>
                )}
              </div>
            )}

            {/* Avisos del docente para la clase */}
            {content?.avisos?.length > 0 && (
              <div style={styles.avisosBox}>
                <h3 style={styles.avisosTitle}>📌 Avisos de tu docente</h3>
                {content.avisos.map((a, i) => (
                  <div key={i} style={styles.avisoItem}>
                    <div style={styles.avisoTexto}>{a.texto}</div>
                    <div style={styles.avisoAutor}>
                      — {a.autor?.nombre || 'Docente'} · {new Date(a.fecha).toLocaleDateString('es-ES')}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Interacción emocional */}
            <div style={styles.emotionBox}>
              <p style={styles.emotionTitle}>¿Cómo te sientes hoy?</p>
              <div style={styles.emotionRow}>
                {emotions.map(e => (
                  <button key={e} onClick={() => setEmotion(e)}
                    style={{ ...styles.emotionBtn, ...(emotion === e ? styles.emotionBtnActive : {}) }}>
                    {e}
                  </button>
                ))}
              </div>
              {emotion && <p style={styles.emotionMsg}>¡Gracias por compartir! Hoy te sientes {emotion}</p>}
            </div>
          </section>
        )}
      </div>

      {/* Footer */}
      <footer style={styles.footer}>
        <span>✦ Iglesia Verbo — Escuela Dominical</span>
        <Link to="/login" style={{ color: 'var(--accent)', fontSize: 13 }}>
          Acceso docentes / admin
        </Link>
      </footer>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: 'var(--surface-2)', display: 'flex', flexDirection: 'column' },
  navbar: { background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '14px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50, boxShadow: 'var(--shadow-sm)' },
  navBrand: { display: 'flex', alignItems: 'center', gap: 10 },
  navIcon: { fontSize: 22, color: 'var(--accent)' },
  navName: { fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.2 },
  navSub: { fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' },
  loginBtn: { padding: '8px 18px', background: 'var(--accent)', color: '#fff', borderRadius: 'var(--radius-md)', fontSize: 13, fontWeight: 500, textDecoration: 'none' },
  hero: { background: 'var(--primary)', padding: '56px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: '100%' },
  heroContent: { maxWidth: 560 },
  heroBadge: { display: 'inline-block', background: 'rgba(79,110,247,0.2)', color: 'var(--accent-mid)', borderRadius: 20, padding: '4px 14px', fontSize: 12, fontWeight: 500, marginBottom: 16, letterSpacing: '0.05em' },
  heroTitle: { fontFamily: 'var(--font-display)', fontSize: 38, fontWeight: 600, color: '#fff', lineHeight: 1.2, marginBottom: 16 },
  heroDesc: { fontSize: 15, color: 'rgba(255,255,255,0.6)', lineHeight: 1.7, maxWidth: 460 },
  heroDecor: { fontSize: 100, opacity: 0.15 },
  container: { flex: 1, maxWidth: 900, margin: '0 auto', padding: '40px 24px', width: '100%' },
  section: { marginBottom: 48 },
  sectionTitle: { fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 20 },
  notifList: { display: 'flex', flexDirection: 'column', gap: 10 },
  notifItem: { display: 'flex', gap: 10, padding: '12px 16px', background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 'var(--radius-md)', fontSize: 14, color: '#92400e' },
  notifDot: { flexShrink: 0, fontWeight: 700 },
  empty: { color: 'var(--text-muted)', fontSize: 14 },
  classGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14 },
  classCard: { background: 'var(--surface)', border: '2px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px 16px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.15s' },
  classCardActive: { borderColor: 'var(--accent)', background: 'var(--accent-soft)' },
  classEmoji: { fontSize: 32, marginBottom: 10 },
  className: { fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 },
  classDesc: { fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 },
  classArrow: { fontSize: 10, color: 'var(--text-muted)', transition: 'transform 0.2s' },
  loadingCard: { padding: '32px', textAlign: 'center', color: 'var(--text-muted)', background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' },
  emptyCard: { padding: '40px 32px', textAlign: 'center', color: 'var(--text-secondary)', background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', fontSize: 15 },
  contentGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 },
  contentCard: { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', padding: '20px', boxShadow: 'var(--shadow-sm)' },
  contentLabel: { fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 },
  contentValue: { fontSize: 15, color: 'var(--text-primary)', fontWeight: 400 },
  avisosBox: { background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 'var(--radius-lg)', padding: '20px 24px', marginBottom: 20 },
  avisosTitle: { fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 600, marginBottom: 14, color: '#92400e' },
  avisoItem: { marginBottom: 12, paddingBottom: 12, borderBottom: '1px solid #fde68a' },
  avisoTexto: { fontSize: 14, color: '#78350f', lineHeight: 1.6 },
  avisoAutor: { fontSize: 12, color: '#a16207', marginTop: 4 },
  emotionBox: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px', textAlign: 'center' },
  emotionTitle: { fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600, marginBottom: 16, color: 'var(--text-primary)' },
  emotionRow: { display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 12 },
  emotionBtn: { fontSize: 32, background: 'var(--surface-2)', border: '2px solid var(--border)', borderRadius: 12, padding: '8px 12px', cursor: 'pointer', transition: 'all 0.15s' },
  emotionBtnActive: { borderColor: 'var(--accent)', background: 'var(--accent-soft)', transform: 'scale(1.15)' },
  emotionMsg: { fontSize: 14, color: 'var(--text-secondary)', marginTop: 8 },
  footer: { background: 'var(--surface)', borderTop: '1px solid var(--border)', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, color: 'var(--text-muted)' },
};
