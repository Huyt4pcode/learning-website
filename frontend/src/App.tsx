import { lazy, Suspense } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { RequireAuth } from './auth/RequireAuth';
import { Layout } from './components/Layout';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { HomePage } from './pages/HomePage';
import { ExamSetupPage, PracticeStartPage } from './pages/StartPages';
import { Spinner } from './components/Spinner';

// Trang dùng KaTeX được tách chunk riêng → trang chủ tải nhanh hơn trên mobile.
const AttemptPage = lazy(() => import('./pages/AttemptPage').then((m) => ({ default: m.AttemptPage })));
const ProgressPage = lazy(() => import('./pages/ProgressPage').then((m) => ({ default: m.ProgressPage })));

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="practice/:slug" element={<RequireAuth><PracticeStartPage /></RequireAuth>} />
            <Route path="exam" element={<RequireAuth><ExamSetupPage /></RequireAuth>} />
            <Route path="attempts/:id" element={<RequireAuth><Suspense fallback={<Spinner />}><AttemptPage /></Suspense></RequireAuth>} />
            <Route path="progress" element={<RequireAuth><Suspense fallback={<Spinner />}><ProgressPage /></Suspense></RequireAuth>} />
            <Route
              path="*"
              element={
                <div className="card narrow">
                  <h1>Không tìm thấy trang</h1>
                  <Link to="/">← Về trang chủ</Link>
                </div>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
