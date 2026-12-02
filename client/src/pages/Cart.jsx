import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Icon from '../components/Icon';
import { clearCart, removeItem, selectCartCount, selectCartSubtotal, updateQty } from '../store/cartSlice';
import { CITIES, vnd } from '../utils/format';
import useDocumentTitle from '../hooks/useDocumentTitle';

export const FREE_SHIP_THRESHOLD = 500000;
export const BASE_SHIP_FEE = 30000;

export default function Cart() {
  useDocumentTitle('Giỏ hàng');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(s => s.cart.items);
  const orders = useSelector(s => s.cart.orders);
  const city = useSelector(s => s.settings.city);
  const count = useSelector(selectCartCount);
  const subtotal = useSelector(selectCartSubtotal);

  const saved = items.reduce((sum, i) => (i.oldPrice > i.price ? sum + (i.oldPrice - i.price) * i.qty : sum), 0);
  const shippingFee = subtotal === 0 || subtotal >= FREE_SHIP_THRESHOLD ? 0 : BASE_SHIP_FEE;
  const total = subtotal + shippingFee;

  const handleClear = () => {
    if (window.confirm('Bạn có chắc muốn xóa toàn bộ sản phẩm trong giỏ hàng?')) {
      dispatch(clearCart());
    }
  };

  return (
    <>
      <nav className="crumbs" aria-label="Đường dẫn">
        <Link to="/">Trang chủ</Link><span>/</span><span>Giỏ hàng</span>
      </nav>

      <div className="list-head" style={{ marginBottom: 12 }}>
        <h1 style={{ fontSize: 22 }}>Giỏ hàng của bạn {count > 0 ? `(${count} sản phẩm)` : ''}</h1>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {orders.length > 0 && (
            <Link className="chip" to="/orders" style={{ textDecoration: 'none' }}>
              <Icon id="box" /> Đơn hàng đã đặt ({orders.length})
            </Link>
          )}
          {items.length > 0 && (
            <button className="link danger" type="button" onClick={handleClear}>
              Xóa tất cả
            </button>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="panel state">
          <Icon id="cart" className="empty-icon" />
          <b>Giỏ hàng của bạn đang trống.</b>
          <span className="muted-txt">Hãy chọn thêm các sản phẩm công nghệ yêu thích để đặt hàng nhé!</span>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link className="primary" to="/products">Khám phá sản phẩm</Link>
            {orders.length > 0 && <Link className="more" to="/orders">Xem lịch sử đơn hàng</Link>}
          </div>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-list">
            {items.map(item => {
              const maxStock = item.stock?.[city] ?? 99;
              return (
                <article key={item.id} className="panel cart-item">
                  <Link to={`/products/${item.id}`} className="cart-thumb">
                    <img src={item.image} alt={item.name} />
                  </Link>

                  <div className="cart-detail">
                    <Link to={`/products/${item.id}`} className="cart-title">{item.name}</Link>
                    <div className="cart-price-row">
                      <span className="price">{vnd(item.price)}</span>
                      {item.oldPrice > item.price && <span className="old">{vnd(item.oldPrice)}</span>}
                    </div>
                    {item.stock && (
                      <small className={maxStock > 0 ? 'ok' : 'error'}>
                        {maxStock > 0 ? `Còn ${maxStock} sản phẩm tại ${CITIES[city]}` : `Tạm hết tại ${CITIES[city]}`}
                      </small>
                    )}
                  </div>

                  <div className="cart-actions">
                    <div className="qty-ctrl">
                      <button
                        type="button"
                        aria-label={`Giảm số lượng ${item.name}`}
                        onClick={() => dispatch(updateQty({ id: item.id, qty: item.qty - 1, max: maxStock }))}
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min="1"
                        max={maxStock || 99}
                        value={item.qty}
                        aria-label={`Số lượng ${item.name}`}
                        onChange={e => dispatch(updateQty({ id: item.id, qty: Number(e.target.value) || 1, max: maxStock }))}
                      />
                      <button
                        type="button"
                        aria-label={`Tăng số lượng ${item.name}`}
                        disabled={maxStock > 0 && item.qty >= maxStock}
                        onClick={() => dispatch(updateQty({ id: item.id, qty: item.qty + 1, max: maxStock }))}
                      >
                        +
                      </button>
                    </div>

                    <b className="cart-line-total">{vnd(item.price * item.qty)}</b>

                    <button
                      className="cart-remove"
                      type="button"
                      aria-label={`Xóa ${item.name}`}
                      title="Xóa khỏi giỏ"
                      onClick={() => dispatch(removeItem(item.id))}
                    >
                      <Icon id="trash" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="panel cart-summary">
            <h2>Tóm tắt đơn hàng</h2>
            <div className="sum-row">
              <span>Tạm tính ({count} sản phẩm)</span>
              <b>{vnd(subtotal)}</b>
            </div>
            {saved > 0 && (
              <div className="sum-row">
                <span>Tiết kiệm được</span>
                <span className="ok">−{vnd(saved)}</span>
              </div>
            )}
            <div className="sum-row">
              <span>Phí vận chuyển</span>
              <b className={shippingFee === 0 ? 'ok' : ''}>{shippingFee === 0 ? 'Miễn phí' : vnd(shippingFee)}</b>
            </div>
            {shippingFee > 0 && (
              <p className="note">Mua thêm <b>{vnd(FREE_SHIP_THRESHOLD - subtotal)}</b> để được miễn phí vận chuyển.</p>
            )}
            <div className="sum-total">
              <span>Tổng cộng</span>
              <span className="price">{vnd(total)}</span>
            </div>
            <button className="primary checkout-btn" type="button" onClick={() => navigate('/checkout')}>
              Tiến hành đặt hàng
            </button>
            <Link className="link" to="/products" style={{ justifySelf: 'center' }}>← Mua thêm sản phẩm khác</Link>
          </aside>
        </div>
      )}
    </>
  );
}