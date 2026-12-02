import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { errorText } from '../api';
import { useAuth } from '../context/AuthContext';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Login() {
  useDocumentTitle('Đăng nhập');
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async e => {
    e.preventDefault(); setBusy(true); setError('');
    try { await login(form.email.trim(), form.password); navigate(from, { replace: true }); }
    catch (err) { setError(errorText(err)); setBusy(false); }
  };

  return (
    <div className="panel auth-card">
      <h1>Đăng nhập H&amp;H</h1>
      <form onSubmit={submit}>
        {import.meta.env.DEV && <p className="note">Bản dev: sau khi chạy <b>npm run seed</b> có thể dùng <b>demo@hh.vn</b> / <b>123456</b>.</p>}
        <label>Email<input type="email" required autoComplete="email" value={form.email} onChange={set('email')} /></label>
        <label>Mật khẩu<input type="password" required autoComplete="current-password" value={form.password} onChange={set('password')} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{busy ? 'Đang đăng nhập…' : 'Đăng nhập'}</button>
      </form>
      <p>Chưa có tài khoản? <Link className="link" to="/register" state={location.state}>Đăng ký</Link></p>
    </div>
  );
}
