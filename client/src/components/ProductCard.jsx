import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addItem } from '../store/cartSlice';
import { CITIES, vnd } from '../utils/format';

export default function ProductCard({ p }) {
  const dispatch = useDispatch();
  const city = useSelector(s => s.settings.city);
  const [added, setAdded] = useState(false);
  const left = p.stock?.[city];

  const handleAdd = () => {
    if (!left) return;
    dispatch(addItem({
      id: p.id,
      name: p.name,
      brand: p.brand,
      price: p.price,
      oldPrice: p.oldPrice,
      image: p.image,
      stock: p.stock,
      maxStock: left,
      qty: 1,
    }));
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="card">
      <Link className="card-body" to={`/products/${p.id}`}>
        {p.discount > 0 && <span className="off">-{p.discount}%</span>}
        <img src={p.image} alt={p.name} loading="lazy" />
        <span className="name">{p.name}</span>
        <span>
          <span className="price">{vnd(p.price)}</span>{' '}
          {p.discount > 0 && <span className="old">{vnd(p.oldPrice)}</span>}
        </span>
        <span className={`stock${left ? '' : ' none'}`}>{left ? 'Còn hàng' : 'Tạm hết'} tại {CITIES[city]}</span>
      </Link>
      <button
        className={`card-add${added ? ' added' : ''}`}
        type="button"
        disabled={!left}
        onClick={handleAdd}
      >
        {!left ? 'Tạm hết hàng' : added ? '✓ Đã thêm vào giỏ' : '+ Thêm vào giỏ'}
      </button>
    </article>
  );
}