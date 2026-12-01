import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { errorText } from '../api';
import { useAuth } from '../context/AuthContext';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Register() {
  useDocumentTitle('Đăng ký');
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={from} replace />;
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async e => {
    e.preventDefault(); setError('');
    if (form.password !== form.confirm) return setError('Mật khẩu nhập lại không khớp.');
    setBusy(true);
    try { await register(form.name.trim(), form.email.trim(), form.password); navigate(from, { replace: true }); }
    catch (err) { setError(errorText(err)); setBusy(false); }
  };

  return (
    <div className="panel auth-card">
      <h1>Tạo tài khoản</h1>
      <form onSubmit={submit}>
        <label>Họ tên<input required maxLength={80} autoComplete="name" value={form.name} onChange={set('name')} /></label>
        <label>Email<input type="email" required autoComplete="email" value={form.email} onChange={set('email')} /></label>
        <label>Mật khẩu (tối thiểu 6 ký tự)<input type="password" required minLength={6} autoComplete="new-password" value={form.password} onChange={set('password')} /></label>
        <label>Nhập lại mật khẩu<input type="password" required autoComplete="new-password" value={form.confirm} onChange={set('confirm')} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{busy ? 'Đang tạo…' : 'Đăng ký'}</button>
      </form>
      <p>Đã có tài khoản? <Link className="link" to="/login" state={location.state}>Đăng nhập</Link></p>
    </div>
  );
}
