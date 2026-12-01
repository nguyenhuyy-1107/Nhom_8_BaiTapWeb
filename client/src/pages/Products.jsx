import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import ProductCard from '../components/ProductCard';
import { fetchProducts } from '../store/productsSlice';
import useDocumentTitle from '../hooks/useDocumentTitle';

const PAGE = 20;

export default function Products() {
  useDocumentTitle('Sản phẩm');
  const dispatch = useDispatch();
  const [params, setParams] = useSearchParams();
  const { items, total, page, pages, status, appending, error } = useSelector(s => s.products);
  const categories = useSelector(s => s.products.categories);

  const filters = { category: params.get('category') || '', q: params.get('q') || '', sort: params.get('sort') || '' };
  const key = JSON.stringify(filters);

  useEffect(() => {
    dispatch(fetchProducts({ params: { ...JSON.parse(key), page: 1, limit: PAGE } }));
  }, [dispatch, key]);

  const loadMore = () => dispatch(fetchProducts({ params: { ...filters, page: page + 1, limit: PAGE }, append: true }));
  const update = patch => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    setParams(next, { replace: true });
  };
  const reset = () => setParams({}, { replace: true });

  const catName = categories.find(c => c.slug === filters.category)?.name;
  const loading = status === 'loading' && !appending;

  return (
    <section id="all">
      <div className="list-head">
        <h2>{catName || 'Tất cả sản phẩm'}{status === 'succeeded' || appending ? ` (${total})` : ''}</h2>
        <select id="sort" aria-label="Sắp xếp" value={filters.sort} onChange={e => update({ sort: e.target.value })}>
          <option value="">Mặc định</option>
          <option value="asc">Giá thấp đến cao</option>
          <option value="desc">Giá cao đến thấp</option>
          <option value="off">Giảm nhiều nhất</option>
        </select>
      </div>

      <div className="chips filters">
        {[{ slug: '', name: 'Tất cả' }, ...categories].map(c => (
          <button key={c.slug} className="chip" type="button" aria-pressed={filters.category === c.slug} onClick={() => update({ category: c.slug })}>
            {c.shortName || c.name}
          </button>
        ))}
      </div>
      {filters.q && <p className="note">Kết quả cho “{filters.q}”. <button className="link" type="button" onClick={() => update({ q: '' })}>Xóa từ khóa</button></p>}

      {loading && <div className="panel state" role="status">Đang tải sản phẩm…</div>}
      {status === 'failed' && (
        <div className="panel state" role="alert"><b>Không tải được sản phẩm.</b><span>{error}</span>
          <button className="primary" type="button" onClick={() => dispatch(fetchProducts({ params: { ...filters, page: 1, limit: PAGE } }))}>Thử lại</button></div>
      )}
      {!loading && status === 'succeeded' && items.length === 0 && (
        <div className="empty"><b>Không tìm thấy sản phẩm phù hợp.</b><button className="link" type="button" onClick={reset}>Xem tất cả sản phẩm</button></div>
      )}

      {items.length > 0 && !loading && <div className="grid">{items.map(p => <ProductCard key={p.id} p={p} />)}</div>}
      {page < pages && !loading && (
        <button className="more" type="button" disabled={appending} onClick={loadMore}>
          {appending ? 'Đang tải…' : `Xem thêm ${Math.min(PAGE, total - items.length)} sản phẩm`}
        </button>
      )}
    </section>
  );
}
