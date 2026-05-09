# Escuela Dominical — Frontend v2

React + Vite. Tres roles: **Administrador**, **Docente** y **Público (niños)**.

---

## Instalación

```bash
npm install
# opcional: crear .env con la URL del backend
echo "VITE_API_URL=http://localhost:5000/api" > .env
npm run dev
```

Frontend en **http://localhost:3000** — Backend debe correr en **http://localhost:5000**

---

## Estructura

```
src/
├── index.css                      ← Variables CSS globales
├── main.jsx                       ← Entrada
├── App.jsx                        ← Rutas + guards por rol
├── context/
│   └── AuthContext.jsx            ← Estado global de usuario
├── services/
│   └── api.js                     ← Axios con interceptores JWT
├── layouts/
│   ├── AdminLayout.jsx            ← Layout con sidebar admin
│   └── DocenteLayout.jsx          ← Layout con sidebar docente
├── components/
│   └── Sidebar.jsx                ← Sidebar reutilizable (muestra datos reales del usuario)
└── pages/
    ├── Login.jsx                  ← Login con redirect por rol
    ├── ForgotPassword.jsx         ← Solicitar reset de contraseña
    ├── ResetPassword.jsx          ← Nueva contraseña con token
    ├── ChangePassword.jsx         ← Cambio forzado en primer ingreso
    ├── Perfil.jsx                 ← Perfil compartido admin/docente
    ├── public/
    │   └── Home.jsx               ← Página pública para niños (sin auth)
    ├── admin/
    │   ├── Dashboard.jsx          ← Métricas y resumen
    │   ├── Usuarios.jsx           ← CRUD + reset contraseña + correo automático
    │   ├── Clases.jsx             ← Clases + asignación de estudiantes con checkboxes
    │   ├── Asistencia.jsx         ← Registro de asistencia
    │   ├── Notificaciones.jsx     ← Enviar avisos globales/docentes
    │   └── Reportes.jsx           ← Reporte % asistencia por clase
    └── docente/
        ├── Dashboard.jsx          ← Inicio con mis clases y avisos
        ├── Clases.jsx             ← Mis clases asignadas
        ├── Asistencia.jsx         ← Registro de asistencia de mi clase
        ├── Contenido.jsx          ← Editor tema/versículo/actividad + avisos
        └── Notificaciones.jsx     ← Avisos del administrador
```

---

## Rutas

| Ruta                          | Acceso         | Página                        |
|-------------------------------|----------------|-------------------------------|
| `/`                           | Público        | Página informativa niños      |
| `/login`                      | Público        | Inicio de sesión              |
| `/recuperar`                  | Público        | Recuperar contraseña          |
| `/reset-password/:token`      | Público        | Nueva contraseña (por correo) |
| `/cambiar-contrasena`         | Autenticado    | Cambio forzado primer ingreso |
| `/admin`                      | Admin          | Dashboard                     |
| `/admin/usuarios`             | Admin          | CRUD usuarios                 |
| `/admin/clases`               | Admin          | Clases + asignar estudiantes  |
| `/admin/asistencia`           | Admin          | Asistencia                    |
| `/admin/notificaciones`       | Admin          | Notificaciones                |
| `/admin/reportes`             | Admin          | Reportes de asistencia        |
| `/admin/perfil`               | Admin          | Mi perfil                     |
| `/docente`                    | Docente        | Dashboard docente             |
| `/docente/clases`             | Docente        | Mis clases                    |
| `/docente/asistencia/:id`     | Docente        | Registro asistencia           |
| `/docente/contenido/:id`      | Docente        | Editor contenido semanal      |
| `/docente/notificaciones`     | Docente        | Avisos del admin              |
| `/docente/perfil`             | Docente        | Mi perfil                     |

---

## Flujos corregidos

**Login por rol:**
- Admin → `/admin`
- Docente → `/docente`
- `mustChangePassword: true` → `/cambiar-contrasena` (bloqueado hasta completar)

**Sidebar:**
- Muestra el nombre y correo real del usuario autenticado
- Al hacer clic en el nombre va al perfil propio

**Crear usuario (admin):**
- Solo pide nombre, email y rol
- El backend genera contraseña temporal y envía correo
- El usuario ve badge "⏳ Pendiente activar" hasta que cambie su clave

**Asignar estudiantes a clase:**
- Botón "Gestionar estudiantes" en cada tarjeta de clase
- Modal con lista de todos los niños y checkboxes
- Botones "Todos" / "Ninguno" para selección rápida
