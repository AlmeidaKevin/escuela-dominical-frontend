import Sidebar from '../components/Sidebar';

const docenteNavItems = [
  { to: '/docente',                label: 'Inicio',         icon: '⊞', end: true },
  { to: '/docente/clases',         label: 'Mis Clases',     icon: '📚' },
  { to: '/docente/notificaciones', label: 'Avisos',         icon: '🔔' },
];

export default function DocenteLayout({ children, title, subtitle }) {
  return (
    <div style={styles.container}>
      <Sidebar navItems={docenteNavItems} perfilPath="/docente/perfil" />
      <main style={styles.main}>
        {(title || subtitle) && (
          <header style={styles.header}>
            {subtitle && <p style={styles.subtitle}>{subtitle}</p>}
            {title   && <h1 style={styles.title}>{title}</h1>}
          </header>
        )}
        <div>{children}</div>
      </main>
    </div>
  );
}

const styles = {
  container: { display: 'flex', minHeight: '100vh' },
  main: { marginLeft: 'var(--sidebar-width)', flex: 1, minHeight: '100vh', padding: '32px 36px', maxWidth: 'calc(100vw - var(--sidebar-width))' },
  header: { marginBottom: 28 },
  subtitle: { fontSize: 12, fontWeight: 500, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 },
  title: { fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.2 },
};
