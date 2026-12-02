import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { api, errorText } from '../api';
import Icon from '../components/Icon';
import { useAuth } from '../context/AuthContext';
import { addItem } from '../store/cartSlice';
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
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const city = useSelector(s => s.settings.city);
  const [state, setState] = useState({ status: 'loading', product: null, error: '' });
  const [picture, setPicture] = useState(0);
  const [qty, setQty] = useState(1);
  const [addedMsg, setAddedMsg] = useState(false);
  useDocumentTitle(state.product?.name);

  const load = useCallback(() => {
    const ctrl = new AbortController();
    api(`/products/${id}`, { signal: ctrl.signal })
      .then(product => setState({ status: 'ok', product, error: '' }))
      .catch(e => e.name !== 'AbortError' && setState({ status: e.status === 404 || e.status === 400 ? 'missing' : 'failed', product: null, error: errorText(e) }));
    return () => ctrl.abort();
  }, [id]);

  useEffect(() => { setState({ status: 'loading', product: null, error: '' }); setPicture(0); setQty(1); setAddedMsg(false); return load(); }, [load]);

  const { status, product: p } = state;
  const crumbs = tail => (
    <nav className="crumbs" aria-label="Đường dẫn"><Link to="/">Trang chủ</Link>{tail}</nav>
  );

  if (status === 'loading') return <>{crumbs(null)}<div className="panel state" role="status"><b>Đang lấy ảnh và thông số…</b></div></>;
  if (status === 'missing') return <>{crumbs(null)}<div className="panel state"><b>Không tìm thấy sản phẩm này.</b><Link className="primary" to="/products">Xem tất cả sản phẩm</Link></div></>;
  if (status === 'failed') return <>{crumbs(null)}<div className="panel state" role="alert"><b>Không tải được thông tin sản phẩm.</b><span>{state.error}</span><button className="primary" type="button" onClick={load}>Thử lại</button></div></>;

  const available = p.stock?.[city] || 0;
  const safeQty = available > 0 ? Math.min(qty, available) : 1;
  const stepPicture = d => setPicture(i => (i + d + p.images.length) % p.images.length);

  const buildPayload = () => ({
    id: p.id,
    name: p.name,
    brand: p.brand,
    price: p.price,
    oldPrice: p.oldPrice,
    image: p.images?.[0] || '',
    stock: p.stock,
    maxStock: available,
    qty: safeQty,
  });

  const handleAddToCart = () => {
    if (!available) return;
    dispatch(addItem(buildPayload()));
    setAddedMsg(true);
    setTimeout(() => setAddedMsg(false), 2500);
  };

  const handleBuyNow = () => {
    if (!available) return;
    dispatch(addItem(buildPayload()));
    navigate('/checkout');
  };

  return (
    <>
      {crumbs(<><span>/</span><Link to={`/products?category=${p.category.slug}`}>{p.category.name}</Link><span>/</span><span>{p.name}</span></>)}
      <article className="panel product">
        <h1>{p.name}</h1>
        <div className="split">
          <div className="gallery">
            <div className="main-wrap">
              <img className="main-img" src={p.images[picture]} alt={p.name} />
              {p.images.length > 1 && (
                <>
                <button className="gal-arrow prev" type="button" aria-label="Ảnh trước" onClick={() => stepPicture(-1)}><Icon id="chev" /></button>
                <button className="gal-arrow next" type="button" aria-label="Ảnh tiếp theo" onClick={() => stepPicture(1)}><Icon id="chev" /></button>
                </>
              )}
            </div>
            <div className="thumbs">
              {p.images.map((s, i) => (
                <button key={i} type="button" aria-label={`Xem ảnh ${i + 1}`} aria-pressed={i === picture} onClick={() => setPicture(i)}><img src={s} alt="" /></button>
              ))}
            </div>
          </div>
          <div className="info">
            <div className="price-row">
              <span className="price">{vnd(p.price)}</span>
              {p.discount > 0 && <><span className="old">{vnd(p.oldPrice)}</span><b className="error">-{p.discount}%</b></>}
              <span className={`stock-badge${available ? '' : ' none'}`}>
                {available ? `Còn ${available} sản phẩm` : 'Tạm hết hàng'} · {CITIES[city]}
              </span>
            </div>
            {p.rating.count > 0 && <div><span className="stars">{stars(p.rating.average)}</span> {p.rating.average}/5 ({p.rating.count} đánh giá)</div>}
            <p>{p.description}</p>

            <div className="buy-box">
              {available > 0 && (
                <div className="qty-row">
                  <span>Số lượng:</span>
                  <div className="qty-ctrl">
                    <button type="button" aria-label="Giảm số lượng" disabled={safeQty <= 1} onClick={() => setQty(q => Math.max(1, q - 1))}>−</button>
                    <input
                      type="number"
                      min="1"
                      max={available}
                      value={safeQty}
                      aria-label="Số lượng mua"
                      onChange={e => setQty(Math.min(available, Math.max(1, Number(e.target.value) || 1)))}
                    />
                    <button type="button" aria-label="Tăng số lượng" disabled={safeQty >= available} onClick={() => setQty(q => Math.min(available, q + 1))}>+</button>
                  </div>
                  <small className="muted-txt">(Tối đa {available} tại {CITIES[city]})</small>
                </div>
              )}

              <div className="buy-actions">
                <button className="btn-outline" type="button" disabled={!available} onClick={handleAddToCart}>
                  <Icon id="cart" /> {available ? 'Thêm vào giỏ hàng' : `Tạm hết tại ${CITIES[city]}`}
                </button>
                {available > 0 && (
                  <button className="primary buy-now-btn" type="button" onClick={handleBuyNow}>
                    Mua ngay
                  </button>
                )}
              </div>

              {addedMsg && (
                <p className="cart-toast" role="status">
                  ✓ Đã thêm <b>{safeQty}</b> sản phẩm vào giỏ hàng. <Link className="link" to="/cart">Xem giỏ hàng →</Link>
                </p>
              )}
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