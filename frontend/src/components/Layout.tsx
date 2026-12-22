import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AiOutlineHome, AiOutlineFieldTime, AiOutlineLineChart, AiOutlineLogin, AiOutlineLogout, AiOutlineUser } from 'react-icons/ai';
import { useAuth } from '../auth/AuthContext';
import { Starfield } from './Starfield';

export function Layout() {
  const { status, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Đóng menu mobile và cuộn lên đầu khi đổi trang.
  useEffect(() => {
    setOpen(false);
    if (!location.hash) window.scrollTo({ top: 0 });
  }, [location.pathname, location.hash]);

  return (
    <div className="app">
      <Starfield />
      <header className={['navbar', scrolled && 'navbar-scrolled', open && 'navbar-open'].filter(Boolean).join(' ')}>
        <div className="container navbar-inner">
          <NavLink to="/" className="brand" aria-label="Toán 11 – Trang chủ">
            <span className="brand-logo" aria-hidden>
              ∑
            </span>
            <span>
              Toán<span className="accent">11</span>
            </span>
          </NavLink>

          <button
            className={`nav-toggle${open ? ' is-open' : ''}`}
            aria-label={open ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={open}
            aria-controls="main-nav"
            onClick={() => setOpen((o) => !o)}
          >
            <span />
            <span />
            <span />
          </button>

          <nav id="main-nav" className="nav" aria-label="Điều hướng chính">
            <NavLink to="/" end className="nav-link">
              <AiOutlineHome aria-hidden /> Trang chủ
            </NavLink>
            <NavLink to="/exam" className="nav-link">
              <AiOutlineFieldTime aria-hidden /> Thi thử
            </NavLink>
            <NavLink to="/progress" className="nav-link">
              <AiOutlineLineChart aria-hidden /> Tiến độ
            </NavLink>
            {status === 'authenticated' && user ? (
              <>
                <span className="nav-user" title={user.email}>
                  <AiOutlineUser aria-hidden /> {user.displayName}
                </span>
                <button
                  className="btn btn-sm btn-outline"
                  onClick={async () => {
                    await logout();
                    navigate('/');
                  }}
                >
                  <AiOutlineLogout aria-hidden /> Đăng xuất
                </button>
              </>
            ) : status === 'anonymous' ? (
              <NavLink to="/login" className="btn btn-sm btn-primary">
                <AiOutlineLogin aria-hidden /> Đăng nhập
              </NavLink>
            ) : null}
          </nav>
        </div>
      </header>

      <main className="container main">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>Ôn thi Toán 11 · Chương trình GDPT 2018</span>
          <span>© {new Date().getFullYear()} Toán11</span>
        </div>
      </footer>
    </div>
  );
}
