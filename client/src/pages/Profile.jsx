import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorText } from '../api';
import { useAuth } from '../context/AuthContext';
import { dateVi } from '../utils/format';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Profile() {
  useDocumentTitle('Tài khoản');
  const { user, setUser, logout } = useAuth();
  const [name, setName] = useState(user.name);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const save = async e => {
    e.preventDefault(); setMsg({ type: '', text: '' });
    try { const d = await api('/auth/me', { method: 'PATCH', body: { name } }); setUser(d.user); setMsg({ type: 'ok', text: 'Đã lưu.' }); }
    catch (err) { setMsg({ type: 'error', text: errorText(err) }); }
  };

  return (
    <div className="panel auth-card wide-card">
      <h1>Tài khoản của tôi</h1>
      <p><b>Email:</b> {user.email}</p>
      <p><b>Vai trò:</b> {user.role === 'admin' ? 'Quản trị viên' : 'Khách hàng'} · tham gia {dateVi(user.createdAt)}</p>
      <form onSubmit={save}>
        <label>Họ tên<input required maxLength={80} value={name} onChange={e => setName(e.target.value)} /></label>
        {msg.text && <p className={msg.type === 'error' ? 'error' : 'ok'} role="status">{msg.text}</p>}
        <button className="primary">Lưu thay đổi</button>
      </form>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link className="link" to="/orders">Xem lịch sử đơn hàng →</Link>
        <button className="link danger" type="button" onClick={logout}>Đăng xuất</button>
      </div>
    </div>
  );
}