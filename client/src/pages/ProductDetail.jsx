import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { api, errorText } from '../api';
import { useAuth } from '../context/AuthContext';
import { CITIES, dateVi, stars, vnd } from '../utils/format';
import useDocumentTitle from '../hooks/useDocumentTitle';

const NOTES = {
  'no-key': 'Chưa cấu hình khóa MobileAPI.dev.', unsupported: 'MobileAPI.dev chưa hỗ trợ danh mục tai nghe.',
  'not-found': 'Không tìm thấy mẫu này trên MobileAPI.dev.', limit: 'Đã hết lượt gọi API tạm thời, hãy thử lại sau.',
  auth: 'Khóa API không hợp lệ hoặc không đủ quyền.', error: 'Không kết nối được tới MobileAPI.dev.',
};
function sourceNote(s) {
  if (s.status !== 'ok') return `${NOTES[s.status] || ''} Đang hiển thị ${s.images === 'illustration' ? 'ảnh minh họa và ' : ''}thông số mẫu.`;
  const got = [s.images === 'mobileapi' ? 'ảnh' : '', s.specs === 'mobileapi' ? 'thông số' : ''].filter(Boolean).join(' và ');
  return got ? `${got[0].toUpperCase()}${got.slice(1)} lấy từ MobileAPI.dev.` : '';
}

function Reviews({ productId, onChanged }) {
  const { user, isAdmin } = useAuth();
  const [rows, setRows] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => api(`/products/${productId}/reviews`).then(setRows).catch(() => setRows([])), [productId]);
  useEffect(() => { load(); }, [load]);

  const submit = async e => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      await api(`/products/${productId}/reviews`, { method: 'POST', body: { rating, comment } });
      setComment(''); await load(); onChanged();
    } catch (err) { setError(errorText(err)); }
    setBusy(false);
  };
  const remove = async id => {
    try { await api(`/reviews/${id}`, { method: 'DELETE' }); await load(); onChanged(); } catch (err) { setError(errorText(err)); }
  };

  return (
    <section>
      <h2>Đánh giá</h2>
      {user ? (
        <form className="review-form" onSubmit={submit}>
          <label>Số sao
            <select value={rating} onChange={e => setRating(Number(e.target.value))}>
              {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} sao</option>)}
            </select>
          </label>
          <label>Nhận xét<textarea value={comment} maxLength={500} rows={3} onChange={e => setComment(e.target.value)} /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="primary" disabled={busy}>Gửi đánh giá</button>
        </form>
      ) : <p className="note"><Link className="link" to="/login" state={{ from: `/products/${productId}` }}>Đăng nhập</Link> để viết đánh giá.</p>}
      {rows.length === 0 ? <p className="note">Chưa có đánh giá nào.</p> : (
        <ul className="reviews">
          {rows.map(r => (
            <li key={r._id}>
              <div><b>{r.user?.name || 'Người dùng'}</b> <span className="stars" aria-label={`${r.rating} sao`}>{stars(r.rating)}</span> <small>{dateVi(r.createdAt)}</small></div>
              {r.comment && <p>{r.comment}</p>}
              {(isAdmin || r.user?._id === user?.id || r.user?._id === user?._id) && <button className="link" type="button" onClick={() => remove(r._id)}>Xóa</button>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const city = useSelector(s => s.settings.city);
  const [state, setState] = useState({ status: 'loading', product: null, error: '' });
  const [picture, setPicture] = useState(0);
  useDocumentTitle(state.product?.name);

  const load = useCallback(() => {
    const ctrl = new AbortController();
    api(`/products/${id}`, { signal: ctrl.signal })
      .then(product => setState({ status: 'ok', product, error: '' }))
      .catch(e => e.name !== 'AbortError' && setState({ status: e.status === 404 || e.status === 400 ? 'missing' : 'failed', product: null, error: errorText(e) }));
    return () => ctrl.abort();
  }, [id]);

  useEffect(() => { setState({ status: 'loading', product: null, error: '' }); setPicture(0); return load(); }, [load]);

  const { status, product: p } = state;
  const crumbs = tail => (
    <nav className="crumbs" aria-label="Đường dẫn"><Link to="/">Trang chủ</Link>{tail}</nav>
  );

  if (status === 'loading') return <>{crumbs(null)}<div className="panel state" role="status"><b>Đang lấy ảnh và thông số…</b></div></>;
  if (status === 'missing') return <>{crumbs(null)}<div className="panel state"><b>Không tìm thấy sản phẩm này.</b><Link className="primary" to="/products">Xem tất cả sản phẩm</Link></div></>;
  if (status === 'failed') return <>{crumbs(null)}<div className="panel state" role="alert"><b>Không tải được thông tin sản phẩm.</b><span>{state.error}</span><button className="primary" type="button" onClick={load}>Thử lại</button></div></>;

  return (
    <>
      {crumbs(<><span>/</span><Link to={`/products?category=${p.category.slug}`}>{p.category.name}</Link><span>/</span><span>{p.name}</span></>)}
      <article className="panel product">
        <h1>{p.name}</h1>
        <div className="split">
          <div className="gallery">
            <img className="main-img" src={p.images[picture]} alt={p.name} />
            <div className="thumbs">
              {p.images.map((s, i) => (
                <button key={i} type="button" aria-label={`Xem ảnh ${i + 1}`} aria-pressed={i === picture} onClick={() => setPicture(i)}><img src={s} alt="" /></button>
              ))}
            </div>
          </div>
          <div className="info">
            <div>
              <span className="price">{vnd(p.price)}</span>{' '}
              {p.discount > 0 && <><span className="old">{vnd(p.oldPrice)}</span> <b className="error">-{p.discount}%</b></>}
            </div>
            {p.rating.count > 0 && <div><span className="stars">{stars(p.rating.average)}</span> {p.rating.average}/5 ({p.rating.count} đánh giá)</div>}
            <p>{p.description}</p>
            <div className="cities">
              {Object.entries(CITIES).map(([k, v]) => (
                <div key={k} className={`city-row${k === city ? ' on' : ''}`}><span>{v}</span><b>{p.stock[k] ? `Còn ${p.stock[k]} sản phẩm` : 'Tạm hết'}</b></div>
              ))}
            </div>
            <p className="note">{sourceNote(p.source)}</p>
          </div>
        </div>
        <section>
          <h2>Thông số kỹ thuật</h2>
          <table><tbody>{Object.entries(p.specs).map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{String(v)}</td></tr>)}</tbody></table>
        </section>
        <Reviews productId={p.id} onChanged={load} />
      </article>
    </>
  );
}
