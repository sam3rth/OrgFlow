import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/useAuth';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import TasksPage from './pages/TasksPage';
import EmployeesPage from './pages/EmployeesPage';
import ProfilePage from './pages/ProfilePage';

const Layout = ({ children }) => {
  const { user } = useAuth();
  const location = useLocation();
  const isAuthPage =
    location.pathname === '/login' || location.pathname === '/register';

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {user && !isAuthPage && <Sidebar />}
      <main
        style={{
          marginLeft: user && !isAuthPage ? '260px' : '0',
          flex: 1,
          minHeight: '100vh',
          background:
            'radial-gradient(circle at top left, rgba(15,118,110,0.08), transparent 24%), linear-gradient(180deg, #f8fbfd 0%, #eef4f8 100%)',
          overflowX: 'hidden',
        }}
      >
        {children}
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Layout>
          <Routes>
            {/* Public */}
            <Route path='/login' element={<LoginPage />} />
            <Route path='/register' element={<RegisterPage />} />

            {/* All roles */}
            <Route
              path='/dashboard'
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path='/tasks'
              element={
                <ProtectedRoute>
                  <TasksPage />
                </ProtectedRoute>
              }
            />
            <Route
              path='/profile'
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Admin + Manager */}
            <Route
              path='/projects'
              element={
                <RoleRoute allowedRoles={['admin', 'manager']}>
                  <ProjectsPage />
                </RoleRoute>
              }
            />
            <Route
              path='/projects/:id'
              element={
                <RoleRoute allowedRoles={['admin', 'manager']}>
                  <ProjectDetailPage />
                </RoleRoute>
              }
            />

            {/* Admin only */}
            <Route
              path='/employees'
              element={
                <RoleRoute allowedRoles={['admin']}>
                  <EmployeesPage />
                </RoleRoute>
              }
            />

            {/* Default */}
            <Route path='/' element={<Navigate to='/dashboard' replace />} />
            <Route path='*' element={<Navigate to='/dashboard' replace />} />
          </Routes>
        </Layout>
      </Router>
    </AuthProvider>
  );
}

export default App;
