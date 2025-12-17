import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAppStore } from './store/appStore';
import { useAuthStore } from './store/authStore';
import { LoadingProvider } from './context/LoadingContext';
import { GlobalLoader } from './components/ui/Loader';
import { Sidebar } from './components/Layout/Sidebar';
import { Header } from './components/Layout/Header';
import { MobileDrawer } from './components/Layout/MobileDrawer';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Accounts from './pages/Accounts';
import Bikes from './pages/Bikes';
import Credits from './pages/Credits';
import Bank from './pages/Bank';
import Transactions from './pages/Transactions';

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? children : <Navigate to="/login" />;
}

function AppLayout({ children, title }) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleOpenDrawer = () => {
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <MobileDrawer isOpen={isDrawerOpen} onClose={handleCloseDrawer} />
      <div className="flex-1 w-full lg:ml-64 min-w-0">
        <Header title={title} onMenuClick={handleOpenDrawer} />
        <main className="pt-16 lg:pt-24 p-4 sm:p-6 overflow-x-hidden">
          <div className="max-w-full">{children}</div>
        </main>
      </div>
    </div>
  );
}

function App() {
  const { initDarkMode } = useAppStore();

  useEffect(() => {
    initDarkMode();
  }, [initDarkMode]);

  return (
    <LoadingProvider>
      <GlobalLoader />
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <PrivateRoute>
                <AppLayout title="Dashboard">
                  <Dashboard />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/accounts"
            element={
              <PrivateRoute>
                <AppLayout title="Accounts">
                  <Accounts />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/bikes"
            element={
              <PrivateRoute>
                <AppLayout title="Bikes">
                  <Bikes />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/credits"
            element={
              <PrivateRoute>
                <AppLayout title="Credits">
                  <Credits />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/bank"
            element={
              <PrivateRoute>
                <AppLayout title="Bank & Payments">
                  <Bank />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route
            path="/transactions"
            element={
              <PrivateRoute>
                <AppLayout title="Transactions">
                  <Transactions />
                </AppLayout>
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </LoadingProvider>
  );
}

export default App;

