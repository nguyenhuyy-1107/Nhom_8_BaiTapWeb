import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Icon from '../components/Icon';
import { useAuth } from '../context/AuthContext';
import { placeOrder, selectCartCount, selectCartSubtotal } from '../store/cartSlice';
import { setCity } from '../store/settingsSlice';
import { CITIES, dateVi, vnd } from '../utils/format';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { BASE_SHIP_FEE, FREE_SHIP_THRESHOLD } from './Cart';

const COUPONS = {
  HHSALE: { label: 'Giảm 5% (tối đa 200.000₫)', calc: sub => Math.min(Math.round(sub * 0.05), 200000) },
  HH50: { label: 'Giảm 50.000₫ cho đơn từ 500.000₫', calc: sub => (sub >= 500000 ? 50000 : 0) },
};

export default function Checkout() {
  useDocumentTitle('Thanh toán');
  const dispatch = useDispatch();
  const { user } = useAuth();
  const items = useSelector(s => s.cart.items);
  const city = useSelector(s => s.settings.city);
  const count = useSelector(selectCartCount);
  const subtotal = useSelector(selectCartSubtotal);

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: '',
    email: user?.email || '',
    address: '',
    note: '',
  });
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponMsg, setCouponMsg] = useState({ type: '', text: '' });
  const [error, setError] = useState('');
  const [placed, setPlaced] = useState(null);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const shippingFee = subtotal === 0 || subtotal >= FREE_SHIP_THRESHOLD ? 0 : BASE_SHIP_FEE;
  const discountAmount = appliedCoupon && COUPONS[appliedCoupon] ? COUPONS[appliedCoupon].calc(subtotal) : 0;
  const total = Math.max(0, subtotal + shippingFee - discountAmount);

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setAppliedCoupon('');
      setCouponMsg({ type: '', text: '' });
      return;
    }
    const rule = COUPONS[code];
    if (!rule) {
      setAppliedCoupon('');
      setCouponMsg({ type: 'error', text: 'Mã giảm giá không hợp lệ.' });
      return;
    }
    const off = rule.calc(subtotal);
    if (off <= 0) {
      setAppliedCoupon('');
      setCouponMsg({ type: 'error', text: 'Đơn hàng chưa đủ điều kiện áp dụng mã này.' });
      return;
    }
    setAppliedCoupon(code);
    setCouponMsg({ type: 'ok', text: `Đã áp dụng mã ${code}: −${vnd(off)}` });
  };

  const handleSubmit = e => {
    e.preventDefault();
    setError('');

    const cleanName = form.name.trim();
    const cleanPhone = form.phone.replace(/[\s.-]/g, '');
    const cleanAddress = form.address.trim();

    if (cleanName.length < 2) {
      setError('Vui lòng nhập họ và tên người nhận (tối thiểu 2 ký tự).');
      return;
    }
    if (!/^(0|\+84)\d{9}$/.test(cleanPhone)) {
      setError('Số điện thoại không hợp lệ (gồm 10 chữ số, bắt đầu bằng 0).');
      return;
    }
    if (cleanAddress.length < 5) {
      setError('Vui lòng nhập địa chỉ giao hàng chi tiết (số nhà, tên đường, phường/xã…).');
      return;
    }

    const orderId = `DH${Date.now().toString().slice(-6)}`;
    const orderPayload = {
      id: orderId,
      userEmail: user?.email || form.email.trim() || null,
      customer: {
        name: cleanName,
        phone: cleanPhone,
        email: form.email.trim(),
        city,
        cityName: CITIES[city],
        address: cleanAddress,
        note: form.note.trim(),
      },
      items: items.map(i => ({
        id: i.id,
        name: i.name,
        price: i.price,
        image: i.image,
        qty: i.qty,
      })),
      subtotal,
      shippingFee,
      discountAmount,
      couponCode: appliedCoupon,
      total,
    };

    dispatch(placeOrder(orderPayload));
    setPlaced({ ...orderPayload, createdAt: new Date().toISOString(), status: 'Đang xử lý', paymentMethod: 'COD' });
    window.scrollTo(0, 0);
  };

  if (placed) {
    return (
      <>
        <nav className="crumbs" aria-label="Đường dẫn">
          <Link to="/">Trang chủ</Link><span>/</span><span>Đặt hàng thành công</span>
        </nav>

        <section className="panel order-success">
          <div className="success-head">
            <span className="success-badge"><Icon id="check" /></span>
            <h1>Đặt hàng thành công!</h1>
            <p className="muted-txt">Cảm ơn <b>{placed.customer.name}</b> đã mua sắm tại H&amp;H Store. Nhân viên sẽ sớm liên hệ xác nhận đơn hàng của bạn.</p>
          </div>

          <div className="order-meta">
            <div><span>Mã đơn hàng:</span><b>#{placed.id}</b></div>
            <div><span>Ngày đặt:</span><b>{dateVi(placed.createdAt)}</b></div>
            <div><span>Hình thức thanh toán:</span><b>Thanh toán khi nhận hàng (COD)</b></div>
            <div><span>Trạng thái:</span><b className="ok">{placed.status}</b></div>
            <div><span>Người nhận:</span><b>{placed.customer.name} · {placed.customer.phone}</b></div>
            <div><span>Địa chỉ giao:</span><b>{placed.customer.address}, {placed.customer.cityName}</b></div>
            {placed.customer.note && <div><span>Ghi chú:</span><b>{placed.customer.note}</b></div>}
          </div>

          <div className="order-items-box">
            <h3>Sản phẩm đã đặt ({placed.items.reduce((s, i) => s + i.qty, 0)})</h3>
            {placed.items.map(i => (
              <div key={i.id} className="checkout-mini-item">
                <img src={i.image} alt={i.name} />
                <div>
                  <b>{i.name}</b>
                  <small className="muted-txt">SL: {i.qty} × {vnd(i.price)}</small>
                </div>
                <b>{vnd(i.price * i.qty)}</b>
              </div>
            ))}
          </div>

          <div className="sum-total">
            <span>Số tiền thanh toán khi nhận hàng (COD)</span>
            <span className="price">{vnd(placed.total)}</span>
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link className="primary" to="/orders">Xem lịch sử đơn hàng</Link>
            <Link className="more" to="/products">Tiếp tục mua sắm</Link>
          </div>
        </section>
      </>
    );
  }

  if (items.length === 0) {
    return (
      <>
        <nav className="crumbs" aria-label="Đường dẫn">
          <Link to="/">Trang chủ</Link><span>/</span><Link to="/cart">Giỏ hàng</Link><span>/</span><span>Thanh toán</span>
        </nav>
        <div className="panel state">
          <Icon id="cart" className="empty-icon" />
          <b>Chưa có sản phẩm nào để thanh toán.</b>
          <Link className="primary" to="/products">Quay lại mua sắm</Link>
        </div>
      </>
    );
  }

  return (
    <>
      <nav className="crumbs" aria-label="Đường dẫn">
        <Link to="/">Trang chủ</Link><span>/</span><Link to="/cart">Giỏ hàng</Link><span>/</span><span>Thanh toán</span>
      </nav>

      <h1 style={{ fontSize: 22, marginBottom: 12 }}>Thanh toán đơn hàng</h1>

      <form className="cart-layout" onSubmit={handleSubmit}>
        <div className="checkout-main">
          <section className="panel checkout-card">
            <h2>1. Thông tin giao hàng</h2>
            <div className="form-grid-2">
              <label>
                Họ và tên người nhận *
                <input required placeholder="Nguyễn Văn A" value={form.name} onChange={set('name')} />
              </label>
              <label>
                Số điện thoại *
                <input type="tel" required placeholder="0912345678" value={form.phone} onChange={set('phone')} />
              </label>
            </div>

            <div className="form-grid-2">
              <label>
                Email (nhận thông tin đơn hàng)
                <input type="email" placeholder="email@example.com" value={form.email} onChange={set('email')} />
              </label>
              <label>
                Khu vực giao hàng *
                <select value={city} onChange={e => dispatch(setCity(e.target.value))}>
                  {Object.entries(CITIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
            </div>

            <label>
              Địa chỉ nhận hàng chi tiết *
              <input required placeholder="Số nhà, tên đường, phường/xã, quận/huyện…" value={form.address} onChange={set('address')} />
            </label>

            <label>
              Ghi chú giao hàng (tùy chọn)
              <textarea rows={2} maxLength={300} placeholder="Ví dụ: Giao trong giờ hành chính, gọi trước khi giao…" value={form.note} onChange={set('note')} />
            </label>
          </section>

          <section className="panel checkout-card">
            <h2>2. Phương thức thanh toán</h2>
            <label className="cod-option">
              <input type="radio" name="paymentMethod" checked readOnly />
              <div>
                <b>Thanh toán khi nhận hàng (COD)</b>
                <p className="muted-txt">Quý khách được kiểm tra ngoại quan sản phẩm và thanh toán bằng tiền mặt trực tiếp cho nhân viên giao hàng.</p>
              </div>
            </label>
          </section>
        </div>

        <aside className="panel cart-summary">
          <h2>Đơn hàng ({count} sản phẩm)</h2>

          <div className="checkout-items">
            {items.map(i => (
              <div key={i.id} className="checkout-mini-item">
                <img src={i.image} alt={i.name} />
                <div>
                  <span className="mini-name">{i.name}</span>
                  <small className="muted-txt">SL: {i.qty}</small>
                </div>
                <b>{vnd(i.price * i.qty)}</b>
              </div>
            ))}
          </div>

          <div className="coupon-box">
            <div className="coupon-row">
              <input
                type="text"
                placeholder="Nhập mã giảm giá (VD: HHSALE)"
                value={couponInput}
                onChange={e => setCouponInput(e.target.value)}
              />
              <button className="chip" type="button" onClick={handleApplyCoupon}>Áp dụng</button>
            </div>
            {couponMsg.text && (
              <small className={couponMsg.type === 'error' ? 'error' : 'ok'}>{couponMsg.text}</small>
            )}
            <small className="muted-txt">Gợi ý mã: <b>HHSALE</b> (giảm 5%) hoặc <b>HH50</b> (giảm 50.000₫)</small>
          </div>

          <div className="sum-row">
            <span>Tạm tính</span>
            <b>{vnd(subtotal)}</b>
          </div>
          <div className="sum-row">
            <span>Phí vận chuyển</span>
            <b className={shippingFee === 0 ? 'ok' : ''}>{shippingFee === 0 ? 'Miễn phí' : vnd(shippingFee)}</b>
          </div>
          {discountAmount > 0 && (
            <div className="sum-row">
              <span>Voucher ({appliedCoupon})</span>
              <b className="ok">−{vnd(discountAmount)}</b>
            </div>
          )}

          <div className="sum-total">
            <span>Cần thanh toán (COD)</span>
            <span className="price">{vnd(total)}</span>
          </div>

          {error && <p className="error" role="alert">{error}</p>}

          <button className="primary checkout-btn" type="submit">
            Đặt hàng ngay ({vnd(total)})
          </button>
          <Link className="link" to="/cart" style={{ justifySelf: 'center' }}>← Quay lại giỏ hàng</Link>
        </aside>
      </form>
    </>
  );
}