import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Icon from '../components/Icon';
import { cancelOrder } from '../store/cartSlice';
import { dateVi, vnd } from '../utils/format';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function Orders() {
  useDocumentTitle('Đơn hàng của tôi');
  const dispatch = useDispatch();
  const orders = useSelector(s => s.cart.orders);

  const handleCancel = id => {
    if (window.confirm(`Bạn có chắc muốn hủy đơn hàng #${id}?`)) {
      dispatch(cancelOrder(id));
    }
  };

  return (
    <>
      <nav className="crumbs" aria-label="Đường dẫn">
        <Link to="/">Trang chủ</Link><span>/</span><span>Đơn hàng đã đặt</span>
      </nav>

      <div className="list-head" style={{ marginBottom: 12 }}>
        <h1 style={{ fontSize: 22 }}>Lịch sử đơn hàng ({orders.length})</h1>
        <Link className="chip" to="/products" style={{ textDecoration: 'none' }}>Tiếp tục mua sắm</Link>
      </div>

      {orders.length === 0 ? (
        <div className="panel state">
          <Icon id="box" className="empty-icon" />
          <b>Bạn chưa có đơn hàng nào.</b>
          <Link className="primary" to="/products">Mua sắm ngay</Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map(o => (
            <article key={o.id} className="panel order-card">
              <div className="order-card-head">
                <div>
                  <b>Đơn hàng #{o.id}</b>
                  <span className="muted-txt"> · Ngày đặt: {dateVi(o.createdAt)} · Thanh toán: {o.paymentMethod}</span>
                </div>
                <span className={`status-pill ${o.status === 'Đã hủy' ? 'canceled' : 'active'}`}>
                  {o.status}
                </span>
              </div>

              <div className="order-items-box">
                {o.items.map(i => (
                  <div key={i.id} className="checkout-mini-item">
                    <img src={i.image} alt={i.name} />
                    <div>
                      <Link className="cart-title" to={`/products/${i.id}`}>{i.name}</Link>
                      <small className="muted-txt">Số lượng: {i.qty} × {vnd(i.price)}</small>
                    </div>
                    <b>{vnd(i.price * i.qty)}</b>
                  </div>
                ))}
              </div>

              <div className="order-card-foot">
                <div className="muted-txt">
                  Giao đến: <b>{o.customer?.name}</b> ({o.customer?.phone}) — {o.customer?.address}, {o.customer?.cityName}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span>Tổng COD: <b className="price">{vnd(o.total)}</b></span>
                  {o.status === 'Đang xử lý' && (
                    <button className="link danger" type="button" onClick={() => handleCancel(o.id)}>
                      Hủy đơn
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}