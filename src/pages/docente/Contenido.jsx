import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import DocenteLayout from '../../layouts/DocenteLayout';
import API from '../../services/api';

export default function DocenteContenido() {
  const { id } = useParams();
  const [className, setClassName] = useState('');
  const [content, setContent] = useState({ tema: '', versiculo: '', explicacion: '', actividad: '', publicado: false, avisos: [] });
  const [aviso, setAviso] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingAviso, setSavingAviso] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const classes = await API.get('/docente/classes');
        const found = classes.data.find(c => c._id === id);
        if (found) setClassName(found.nombre);

        const res = await API.get(`/docente/weekly/${id}`);
        if (res.data) {
          setContent({
            tema: res.data.tema || '',
            versiculo: res.data.versiculo || '',
            explicacion: res.data.explicacion || '',
            actividad: res.data.actividad || '',
            publicado: res.data.publicado || false,
            avisos: res.data.avisos || [],
          });
        }
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await API.put(`/docente/weekly/${id}`, content);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const handlePublish = async () => {
    const newVal = !content.publicado;
    setSaving(true);
    try {
      await API.put(`/docente/weekly/${id}`, { ...content, publicado: newVal });
      setContent(prev => ({ ...prev, publicado: newVal }));
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const handleAddAviso = async () => {
    if (!aviso.trim()) return;
    setSavingAviso(true);
    try {
      const res = await API.post(`/docente/weekly/${id}/aviso`, { texto: aviso });
      setContent(prev => ({ ...prev, avisos: res.data.avisos || [] }));
      setAviso('');
    } catch (e) { console.error(e); }
    finally { setSavingAviso(false); }
  };

  const semanaLabel = () => {
    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const mon = new Date(d.setDate(diff));
    const sun = new Date(mon); sun.setDate(sun.getDate() + 6);
    return `Semana ${mon.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })} – ${sun.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}`;
  };

  return (
    <DocenteLayout title="Contenido Semanal" subtitle={className}>
      <div style={styles.topBar}>
        <Link to="/docente/clases" style={styles.backLink}>← Volver a mis clases</Link>
        <div style={styles.weekBadge}>📅 {semanaLabel()}</div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 40 }}>Cargando...</p>
      ) : (
        <div style={styles.layout}>
          {/* Editor */}
          <div style={styles.editorCol}>
            <div style={styles.panel}>
              <div style={styles.panelHeader}>
                <h3 style={styles.panelTitle}>Contenido de la semana</h3>
                <div style={styles.publishRow}>
                  <span style={{ ...styles.publishBadge, background: content.publicado ? 'var(--success-soft)' : 'var(--surface-3)', color: content.publicado ? '#15803d' : 'var(--text-muted)' }}>
                    {content.publicado ? '🟢 Publicado' : '⚫ Borrador'}
                  </span>
                  <button onClick={handlePublish} disabled={saving}
                    style={{ ...styles.publishBtn, background: content.publicado ? 'var(--danger-soft)' : 'var(--accent)', color: content.publicado ? 'var(--danger)' : '#fff', border: content.publicado ? '1px solid #fca5a5' : 'none' }}>
                    {content.publicado ? 'Despublicar' : '🚀 Publicar para niños'}
                  </button>
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>🎯 Tema de la semana</label>
                <input value={content.tema}
                  onChange={e => setContent({ ...content, tema: e.target.value })}
                  placeholder="Ej: La fe de Abraham"
                  style={styles.input} />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>📜 Versículo a memorizar</label>
                <input value={content.versiculo}
                  onChange={e => setContent({ ...content, versiculo: e.target.value })}
                  placeholder="Ej: Hebreos 11:1 — La fe es la certeza..."
                  style={styles.input} />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>💡 Explicación / reflexión</label>
                <textarea value={content.explicacion}
                  onChange={e => setContent({ ...content, explicacion: e.target.value })}
                  placeholder="Escribe la explicación del tema..."
                  rows={5} style={styles.textarea} />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>✏️ Actividad</label>
                <textarea value={content.actividad}
                  onChange={e => setContent({ ...content, actividad: e.target.value })}
                  placeholder="Describe la actividad de la clase..."
                  rows={4} style={styles.textarea} />
              </div>

              <div style={styles.saveRow}>
                {saved && <span style={styles.savedMsg}>✓ Cambios guardados</span>}
                <button onClick={handleSave} disabled={saving} style={styles.primaryBtn}>
                  {saving ? 'Guardando...' : 'Guardar cambios'}
                </button>
              </div>
            </div>
          </div>

          {/* Avisos */}
          <div style={styles.avisosCol}>
            <div style={styles.panel}>
              <h3 style={styles.panelTitle}>📌 Avisos para el grupo</h3>
              <p style={styles.panelSub}>Los avisos son visibles para los niños en la página principal.</p>

              <div style={styles.avisosInput}>
                <textarea value={aviso}
                  onChange={e => setAviso(e.target.value)}
                  placeholder="Escribe un aviso o recordatorio..."
                  rows={3} style={styles.textarea} />
                <button onClick={handleAddAviso} disabled={savingAviso || !aviso.trim()}
                  style={{ ...styles.primaryBtn, width: '100%', marginTop: 10, opacity: (!aviso.trim() || savingAviso) ? 0.6 : 1 }}>
                  {savingAviso ? 'Publicando...' : '+ Publicar aviso'}
                </button>
              </div>

              <div style={styles.avisosList}>
                {content.avisos.length === 0 ? (
                  <p style={styles.emptyAvisos}>No hay avisos publicados.</p>
                ) : (
                  [...content.avisos].reverse().map((a, i) => (
                    <div key={i} style={styles.avisoItem}>
                      <p style={styles.avisoTexto}>{a.texto}</p>
                      <span style={styles.avisoMeta}>
                        {a.autor?.nombre || 'Tú'} · {new Date(a.fecha).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Preview rápido */}
            <div style={{ ...styles.panel, marginTop: 16 }}>
              <h3 style={styles.panelTitle}>👁 Vista previa</h3>
              <p style={styles.panelSub}>Así verán los niños el contenido cuando esté publicado.</p>
              {content.tema ? (
                <div style={styles.preview}>
                  {content.tema && <div style={styles.previewItem}><span style={styles.previewLabel}>Tema</span><span>{content.tema}</span></div>}
                  {content.versiculo && <div style={styles.previewItem}><span style={styles.previewLabel}>Versículo</span><span style={{ fontStyle: 'italic', color: '#15803d' }}>"{content.versiculo}"</span></div>}
                </div>
              ) : <p style={styles.emptyAvisos}>Escribe el tema para ver la vista previa.</p>}
            </div>
          </div>
        </div>
      )}
    </DocenteLayout>
  );
}

const styles = {
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  backLink: { fontSize: 13, color: 'var(--accent)', textDecoration: 'none' },
  weekBadge: { fontSize: 13, color: 'var(--text-secondary)', background: 'var(--surface)', border: '1px solid var(--border)', padding: '5px 12px', borderRadius: 20 },
  layout: { display: 'grid', gridTemplateColumns: '1fr 360px', gap: 20, alignItems: 'start' },
  editorCol: {},
  avisosCol: {},
  panel: { background: 'var(--surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', padding: '22px 24px', boxShadow: 'var(--shadow-sm)' },
  panelHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 },
  panelTitle: { fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' },
  panelSub: { fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 },
  publishRow: { display: 'flex', alignItems: 'center', gap: 10 },
  publishBadge: { padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500 },
  publishBtn: { padding: '7px 14px', borderRadius: 'var(--radius-md)', fontSize: 13, fontWeight: 500, cursor: 'pointer' },
  formGroup: { marginBottom: 18 },
  label: { display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 6 },
  input: { width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 14, color: 'var(--text-primary)', background: 'var(--surface)', outline: 'none' },
  textarea: { width: '100%', padding: '10px 14px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', fontSize: 14, color: 'var(--text-primary)', background: 'var(--surface-2)', outline: 'none', resize: 'vertical', lineHeight: 1.6, fontFamily: 'var(--font-body)' },
  saveRow: { display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 14, marginTop: 8 },
  savedMsg: { fontSize: 13, color: '#15803d', fontWeight: 500 },
  primaryBtn: { padding: '9px 20px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', fontSize: 14, fontWeight: 500, cursor: 'pointer' },
  avisosInput: { marginBottom: 20 },
  avisosList: { display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 280, overflowY: 'auto' },
  emptyAvisos: { fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', padding: '16px 0' },
  avisoItem: { background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '12px 14px' },
  avisoTexto: { fontSize: 13, color: 'var(--text-primary)', lineHeight: 1.5, marginBottom: 6 },
  avisoMeta: { fontSize: 11, color: 'var(--text-muted)' },
  preview: { display: 'flex', flexDirection: 'column', gap: 10 },
  previewItem: { display: 'flex', flexDirection: 'column', gap: 3 },
  previewLabel: { fontSize: 10, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' },
};
