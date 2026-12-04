import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { api, errorText } from '../api';
import { useAuth } from '../context/AuthContext';
import { dateVi, vnd } from '../utils/format';
import useDocumentTitle from '../hooks/useDocumentTitle';

const EMPTY = { name: '', brand: '', category: '', price: '', oldPrice: '', hn: 0, hcm: 0, featured: false, description: '', image: '' };

function ProductsAdmin() {
  const categories = useSelector(s => s.products.categories);
  const [data, setData] = useState({ items: [], page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => api(`/products?limit=10&page=${page}&q=${encodeURIComponent(q)}`).then(setData).catch(e => setError(errorText(e))), [page, q]);
  useEffect(() => { load(); }, [load]);

  const edit = p => setForm({ id: p.id, name: p.name, brand: p.brand, category: p.category.slug, price: p.price, oldPrice: p.oldPrice, hn: p.stock.hn, hcm: p.stock.hcm, featured: p.featured, description: '', image: '' });
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const save = async e => {
    e.preventDefault(); setError('');
    const body = {
      name: form.name, brand: form.brand, category: form.category, price: Number(form.price), oldPrice: Number(form.oldPrice) || 0,
      stock: { hn: Number(form.hn) || 0, hcm: Number(form.hcm) || 0 }, featured: form.featured,
    };
    if (!form.id && form.description) body.description = form.description;
    if (form.image) body.images = [form.image];
    try {
      await api(form.id ? `/products/${form.id}` : '/products', { method: form.id ? 'PUT' : 'POST', body });
      setForm(null); load();
    } catch (err) { setError(errorText(err)); }
  };
  const remove = async p => {
    if (!window.confirm(`Xóa "${p.name}"?`)) return;
    try { await api(`/products/${p.id}`, { method: 'DELETE' }); load(); } catch (err) { setError(errorText(err)); }
  };

  return (
    <>
      <div className="list-head">
        <input className="admin-search" type="search" placeholder="Tìm sản phẩm…" value={q} onChange={e => { setQ(e.target.value); setPage(1); }} />
        <button className="primary" type="button" onClick={() => setForm({ ...EMPTY, category: categories[0]?.slug || '' })}>Thêm sản phẩm</button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}

      {form && (
        <form className="panel admin-form" onSubmit={save}>
          <h3>{form.id ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h3>
          <label>Tên<input required value={form.name} onChange={set('name')} /></label>
          <label>Hãng<input required value={form.brand} onChange={set('brand')} /></label>
          <label>Danh mục
            <select required value={form.category} onChange={set('category')}>{categories.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>
          </label>
          <label>Giá bán (₫)<input type="number" min="0" required value={form.price} onChange={set('price')} /></label>
          <label>Giá gốc (₫)<input type="number" min="0" value={form.oldPrice} onChange={set('oldPrice')} /></label>
          <label>Tồn kho Hà Nội<input type="number" min="0" value={form.hn} onChange={set('hn')} /></label>
          <label>Tồn kho TP.HCM<input type="number" min="0" value={form.hcm} onChange={set('hcm')} /></label>
          <label>Link ảnh (tùy chọn)<input type="url" placeholder="https://…" value={form.image} onChange={set('image')} /></label>
          {!form.id && <label>Mô tả<textarea rows={3} value={form.description} onChange={set('description')} /></label>}
          <label className="check"><input type="checkbox" checked={form.featured} onChange={set('featured')} /> Sản phẩm nổi bật</label>
          <div className="row"><button className="primary">Lưu</button><button className="link" type="button" onClick={() => setForm(null)}>Hủy</button></div>
        </form>
      )}

      <div className="table-wrap">
        <table className="admin-table">
          <thead><tr><th>Tên</th><th>Danh mục</th><th>Giá</th><th>Tồn (HN / HCM)</th><th /></tr></thead>
          <tbody>
            {data.items.map(p => (
              <tr key={p.id}>
                <td>{p.name}</td><td>{p.category.name}</td><td>{vnd(p.price)}</td><td>{p.stock.hn} / {p.stock.hcm}</td>
                <td className="actions"><button className="link" type="button" onClick={() => edit(p)}>Sửa</button><button className="link danger" type="button" onClick={() => remove(p)}>Xóa</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="pager">
        <button className="chip" type="button" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Trước</button>
        <span>Trang {data.page}/{Math.max(data.pages, 1)} · {data.total} sản phẩm</span>
        <button className="chip" type="button" disabled={page >= data.pages} onClick={() => setPage(p => p + 1)}>Sau</button>
      </div>
    </>
  );
}

function UsersAdmin() {
  const { user: me } = useAuth();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const load = useCallback(() => api('/users').then(setRows).catch(e => setError(errorText(e))), []);
  useEffect(() => { load(); }, [load]);

  const setRole = async (id, role) => {
    setError('');
    try { await api(`/users/${id}/role`, { method: 'PATCH', body: { role } }); load(); } catch (e) { setError(errorText(e)); }
  };

  return (
    <>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="table-wrap">
        <table className="admin-table">
          <thead><tr><th>Tên</th><th>Email</th><th>Vai trò</th></tr></thead>
          <tbody>
            {rows.map(u => (
              <tr key={u.id || u._id}>
                <td>{u.name}</td><td>{u.email}</td>
                <td>
                  <select value={u.role} disabled={(u.id || u._id) === me.id} aria-label={`Vai trò của ${u.name}`} onChange={e => setRole(u.id || u._id, e.target.value)}>
                    <option value="user">Khách hàng</option><option value="admin">Quản trị</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

const ORDER_STATUSES = ['Đang xử lý', 'Đã xác nhận', 'Đang giao', 'Đã giao', 'Đã hủy'];
// Phải khớp với STATUS_FLOW trong server/src/config/shop.js
const NEXT_STATUS = {
  'Đang xử lý': ['Đã xác nhận', 'Đã hủy'],
  'Đã xác nhận': ['Đang giao', 'Đã hủy'],
  'Đang giao': ['Đã giao', 'Đã hủy'],
  'Đã giao': [],
  'Đã hủy': [],
};

function OrdersAdmin() {
  const [data, setData] = useState({ items: [], page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    const qs = new URLSearchParams({ page, limit: 10 });
    if (status) qs.set('status', status);
    if (q) qs.set('q', q);
    return api(`/orders?${qs}`).then(setData).catch(e => setError(errorText(e)));
  }, [page, status, q]);
  useEffect(() => { load(); }, [load]);

  const change = async (o, next) => {
    if (next === 'Đã hủy' && !window.confirm(`Hủy đơn #${o.code}? Hàng sẽ được cộng lại vào kho.`)) return;
    setError('');
    try { await api(`/orders/${o.id}/status`, { method: 'PATCH', body: { status: next } }); load(); } catch (e) { setError(errorText(e)); }
  };

  return (
    <>
      <div className="list-head">
        <input className="admin-search" type="search" placeholder="Tìm mã đơn, SĐT, tên…" value={q} onChange={e => { setQ(e.target.value); setPage(1); }} />
        <select value={status} aria-label="Lọc trạng thái" onChange={e => { setStatus(e.target.value); setPage(1); }}>
          <option value="">Tất cả trạng thái</option>
          {ORDER_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {error && <p className="error" role="alert">{error}</p>}

      <div className="table-wrap">
        <table className="admin-table">
          <thead><tr><th>Mã đơn</th><th>Ngày đặt</th><th>Khách hàng</th><th>Sản phẩm</th><th>Tổng</th><th>Trạng thái</th></tr></thead>
          <tbody>
            {data.items.map(o => (
              <tr key={o.id}>
                <td><b>#{o.code}</b></td>
                <td>{dateVi(o.createdAt)}</td>
                <td>{o.customer.name}<br /><small className="muted-txt">{o.customer.phone} · {o.customer.cityName}</small></td>
                <td>{o.items.map(i => <div key={i.product}><small>{i.qty} × {i.name}</small></div>)}</td>
                <td>{vnd(o.total)}</td>
                <td>
                  <select value={o.status} disabled={NEXT_STATUS[o.status].length === 0} aria-label={`Trạng thái đơn ${o.code}`} onChange={e => change(o, e.target.value)}>
                    {[o.status, ...NEXT_STATUS[o.status]].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="pager">
        <button className="chip" type="button" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Trước</button>
        <span>Trang {data.page}/{Math.max(data.pages, 1)} · {data.total} đơn hàng</span>
        <button className="chip" type="button" disabled={page >= data.pages} onClick={() => setPage(p => p + 1)}>Sau</button>
      </div>
    </>
  );
}

export default function Admin() {
  useDocumentTitle('Quản trị');
  const [tab, setTab] = useState('products');
  return (
    <section className="admin">
      <h1>Quản trị</h1>
      <div className="chips">
        <button className="chip" type="button" aria-pressed={tab === 'products'} onClick={() => setTab('products')}>Sản phẩm</button>
        <button className="chip" type="button" aria-pressed={tab === 'orders'} onClick={() => setTab('orders')}>Đơn hàng</button>
        <button className="chip" type="button" aria-pressed={tab === 'users'} onClick={() => setTab('users')}>Người dùng</button>
      </div>
      {tab === 'products' && <ProductsAdmin />}
      {tab === 'orders' && <OrdersAdmin />}
      {tab === 'users' && <UsersAdmin />}
    </section>
  );
}
