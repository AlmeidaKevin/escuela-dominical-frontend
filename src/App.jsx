import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Páginas públicas
import Home         from './pages/public/Home';
import Login        from './pages/Login';
import ForgotPassword  from './pages/ForgotPassword';
import ResetPassword   from './pages/ResetPassword';
import ChangePassword  from './pages/ChangePassword';

// Admin
import Dashboard      from './pages/admin/Dashboard';
import Usuarios       from './pages/admin/Usuarios';
import Clases         from './pages/admin/Clases';
import AsistenciaAdmin from './pages/admin/Asistencia';
import Notificaciones  from './pages/admin/Notificaciones';
import Reportes        from './pages/admin/Reportes';
import Perfil          from './pages/Perfil';

// Docente
import DocenteDashboard   from './pages/docente/Dashboard';
import DocenteClases      from './pages/docente/Clases';
import DocenteAsistencia  from './pages/docente/Asistencia';
import DocenteContenido   from './pages/docente/Contenido';
import DocenteNotificaciones from './pages/docente/Notificaciones';

// Guards
function PrivateRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.rol)) return <Navigate to="/login" replace />;
  if (user.mustChangePassword && window.location.pathname !== '/cambiar-contrasena')
    return <Navigate to="/cambiar-contrasena" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Públicas */}
      <Route path="/"              element={<Home />} />
      <Route path="/login"         element={<Login />} />
      <Route path="/recuperar"     element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route path="/cambiar-contrasena"    element={<ChangePassword />} />

      {/* Admin */}
      <Route path="/admin"               element={<PrivateRoute roles={['admin']}><Dashboard /></PrivateRoute>} />
      <Route path="/admin/usuarios"      element={<PrivateRoute roles={['admin']}><Usuarios /></PrivateRoute>} />
      <Route path="/admin/clases"        element={<PrivateRoute roles={['admin']}><Clases /></PrivateRoute>} />
      <Route path="/admin/asistencia"    element={<PrivateRoute roles={['admin']}><AsistenciaAdmin /></PrivateRoute>} />
      <Route path="/admin/notificaciones" element={<PrivateRoute roles={['admin']}><Notificaciones /></PrivateRoute>} />
      <Route path="/admin/reportes"      element={<PrivateRoute roles={['admin']}><Reportes /></PrivateRoute>} />
      <Route path="/admin/perfil"        element={<PrivateRoute roles={['admin']}><Perfil /></PrivateRoute>} />

      {/* Docente */}
      <Route path="/docente"                  element={<PrivateRoute roles={['docente']}><DocenteDashboard /></PrivateRoute>} />
      <Route path="/docente/clases"           element={<PrivateRoute roles={['docente']}><DocenteClases /></PrivateRoute>} />
      <Route path="/docente/asistencia/:id"   element={<PrivateRoute roles={['docente']}><DocenteAsistencia /></PrivateRoute>} />
      <Route path="/docente/contenido/:id"    element={<PrivateRoute roles={['docente']}><DocenteContenido /></PrivateRoute>} />
      <Route path="/docente/notificaciones"   element={<PrivateRoute roles={['docente']}><DocenteNotificaciones /></PrivateRoute>} />
      <Route path="/docente/perfil"           element={<PrivateRoute roles={['docente']}><Perfil /></PrivateRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
