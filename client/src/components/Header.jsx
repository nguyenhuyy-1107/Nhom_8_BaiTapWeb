import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Icon from './Icon';
import { useAuth } from '../context/AuthContext';
import { setCity, toggleTheme } from '../store/settingsSlice';
import { selectCartCount } from '../store/cartSlice';
import { CITIES } from '../utils/format';

export default function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, logout } = useAuth();
  const city = useSelector(s => s.settings.city);
  const theme = useSelector(s => s.settings.theme);
  const cartCount = useSelector(selectCartCount);
  const categories = useSelector(s => s.products.categories);
  const [menuOpen, setMenuOpen] = useState(false);
  const [q, setQ] = useState('');
  const menuRef = useRef(null);

  useEffect(() => {
    setQ(location.pathname === '/products' ? new URLSearchParams(location.search).get('q') || '' : '');
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const close = e => { if (e.type === 'keydown' ? e.key === 'Escape' : !menuRef.current?.contains(e.target)) setMenuOpen(false); };
    document.addEventListener('click', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('click', close); document.removeEventListener('keydown', close); };
  }, []);

  const search = e => {
    e.preventDefault();
    navigate(q.trim() ? `/products?q=${encodeURIComponent(q.trim())}` : '/products');
  };

  return (
    <header className="gutter">
      <div className="inner bar">
        <Link className="logo" to="/" aria-label="H&H, về trang chủ"><b>H&amp;H</b></Link>

        <div className="menu-wrap" ref={menuRef}>
          <button className="hbtn" type="button" aria-expanded={menuOpen} aria-controls="menu" onClick={() => setMenuOpen(o => !o)}>
            <Icon id="apps" />Danh mục
          </button>
          {menuOpen && (
            <nav className="drop" id="menu">
              {categories.map(c => (
                <Link key={c.slug} className="cat" to={`/products?category=${c.slug}`}>
                  <Icon id={c.slug} /><span>{c.shortName || c.name}</span><Icon id="chev" className="chev" />
                </Link>
              ))}
            </nav>
          )}
        </div>

        <label className="hbtn">
          <Icon id="pin" />
          <select id="city" value={city} aria-label="Chọn thành phố" onChange={e => dispatch(setCity(e.target.value))}>
            {Object.entries(CITIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>

        <form className="search" role="search" onSubmit={search}>
          <Icon id="find" />
          <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Bạn muốn tìm gì hôm nay?" aria-label="Tìm sản phẩm" autoComplete="off" />
        </form>

        <button
          className="hbtn theme-btn"
          type="button"
          onClick={() => dispatch(toggleTheme())}
          aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
          title={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
        >
          <Icon id={theme === 'dark' ? 'sun' : 'moon'} />
          <span className="btn-label">{theme === 'dark' ? 'Sáng' : 'Tối'}</span>
        </button>

        <Link className="hbtn cart-btn" to="/cart" aria-label={`Giỏ hàng (${cartCount} sản phẩm)`}>
          <Icon id="cart" />
          <span className="btn-label">Giỏ hàng</span>
          {cartCount > 0 && <b className="cart-badge">{cartCount > 99 ? '99+' : cartCount}</b>}
        </Link>

        {user ? (
          <>
            {isAdmin && <Link className="hbtn" to="/admin">Quản trị</Link>}
            <Link className="hbtn" id="userBtn" to="/profile" title={`Đang đăng nhập: ${user.name}`}><span>{user.name}</span><Icon id="user" /></Link>
            <button className="hbtn" type="button" onClick={logout}>Đăng xuất</button>
          </>
        ) : (
          <Link className="hbtn" id="userBtn" to="/login"><span>Đăng nhập</span><Icon id="user" /></Link>
        )}
      </div>
    </header>
  );
}