import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export function Layout() {
  const { status, user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="app">
      <header className="topbar">
        <div className="container topbar-inner">
          <NavLink to="/" className="brand" aria-label="Trang chủ">
            <span className="brand-logo" aria-hidden>
              ∑
            </span>
            Toán 11
          </NavLink>
          <nav className="nav" aria-label="Điều hướng chính">
            <NavLink to="/" end>
              Chương
            </NavLink>
            <NavLink to="/exam">Thi thử</NavLink>
            <NavLink to="/progress">Tiến độ</NavLink>
          </nav>
          <div className="topbar-user">
            {status === 'authenticated' && user ? (
              <>
                <span className="user-name" title={user.email}>
                  {user.displayName}
                </span>
                <button
                  className="btn btn-sm btn-ghost"
                  onClick={async () => {
                    await logout();
                    navigate('/');
                  }}
                >
                  Đăng xuất
                </button>
              </>
            ) : status === 'anonymous' ? (
              <NavLink to="/login" className="btn btn-sm">
                Đăng nhập
              </NavLink>
            ) : null}
          </div>
        </div>
      </header>
      <main className="container main">
        <Outlet />
      </main>
      <footer className="footer container muted small">Ôn thi Toán 11 · Chương trình GDPT 2018</footer>
    </div>
  );
}
