import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import ProductCard from '../components/ProductCard';
import { fetchProducts } from '../store/productsSlice';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { vnd } from '../utils/format';

const PAGE_SIZE = 20;

const RAM_OPTIONS = ['8GB', '12GB', '16GB', '24GB'];

const PRICE_RANGES = [
  { label: 'Tất cả giá', min: '', max: '' },
  { label: 'Dưới 10 triệu', min: '', max: '10000000' },
  { label: '10 - 20 triệu', min: '10000000', max: '20000000' },
  { label: '20 - 35 triệu', min: '20000000', max: '35000000' },
  { label: 'Trên 35 triệu', min: '35000000', max: '' },
];

const BRANDS_BY_CAT = {
  phone: ['Apple', 'Samsung', 'Xiaomi', 'OPPO', 'vivo', 'Google', 'realme'],
  laptop: ['Apple', 'ASUS', 'Dell', 'HP', 'Lenovo', 'Acer', 'MSI'],
  watch: ['Apple', 'Samsung', 'Garmin', 'Xiaomi', 'Huawei', 'Amazfit'],
  earphone: ['Apple', 'Samsung', 'Sony', 'JBL', 'Bose', 'Marshall', 'Soundcore', 'Sennheiser'],
};

export default function Products() {
  useDocumentTitle('Sản phẩm');
  const dispatch = useDispatch();
  const [params, setParams] = useSearchParams();

  const { items, total, page, pages, status, appending, error } = useSelector(s => s.products);
  const categories = useSelector(s => s.products.categories);
  const city = useSelector(s => s.settings.city);

  const category = params.get('category') || '';
  const q = params.get('q') || '';
  const sort = params.get('sort') || '';
  const brandParam = params.getAll('brand');
  const ramParam = params.get('ram') || '';
  const minPrice = params.get('minPrice') || '';
  const maxPrice = params.get('maxPrice') || '';
  const inStock = params.get('inStock') === 'true';

  const [customMin, setCustomMin] = useState(minPrice);
  const [customMax, setCustomMax] = useState(maxPrice);

  useEffect(() => {
    setCustomMin(minPrice);
    setCustomMax(maxPrice);
  }, [minPrice, maxPrice]);

  const filters = {
    category,
    q,
    sort,
    brand: brandParam,
    ram: ramParam,
    minPrice,
    maxPrice,
    inStock: inStock ? 'true' : '',
    city: inStock ? city : '',
  };

  const filterKey = JSON.stringify(filters);

  useEffect(() => {
    const currentFilters = JSON.parse(filterKey);
    dispatch(fetchProducts({ params: { ...currentFilters, page: 1, limit: PAGE_SIZE } }));
  }, [dispatch, filterKey, city]);

  const updateParams = (patch) => {
    const next = new URLSearchParams(params);

    Object.entries(patch).forEach(([key, value]) => {
      next.delete(key);
      if (Array.isArray(value)) {
        value.forEach(v => v && next.append(key, v));
      } else if (value !== '' && value != null && value !== false) {
        next.set(key, value);
      }
    });

    setParams(next, { replace: true });
  };

  const toggleArrayFilter = (key, currentList, targetValue) => {
    const exists = currentList.includes(targetValue);
    const nextList = exists
      ? currentList.filter(item => item !== targetValue)
      : [...currentList, targetValue];
    updateParams({ [key]: nextList });
  };

  const applyCustomPrice = (e) => {
    e.preventDefault();
    updateParams({ minPrice: customMin, maxPrice: customMax });
  };

  const resetAll = () => setParams({}, { replace: true });

  const loadMore = () => {
    dispatch(fetchProducts({ params: { ...filters, page: page + 1, limit: PAGE_SIZE }, append: true }));
  };

  const availableBrands = category ? (BRANDS_BY_CAT[category] || []) : Object.values(BRANDS_BY_CAT).flat();
  const uniqueBrands = [...new Set(availableBrands)];
  const catName = categories.find(c => c.slug === category)?.name;
  const loading = status === 'loading' && !appending;

  return (
    <section id="all">
      <div className="list-head">
        <h2>{catName || 'Tất cả sản phẩm'}{status === 'succeeded' || appending ? ` (${total})` : ''}</h2>
        <select id="sort" aria-label="Sắp xếp" value={sort} onChange={e => updateParams({ sort: e.target.value })}>
          <option value="">Mặc định</option>
          <option value="asc">Giá thấp đến cao</option>
          <option value="desc">Giá cao đến thấp</option>
          <option value="off">Giảm nhiều nhất</option>
        </select>
      </div>

      {/* Lọc Danh mục */}
      <div className="chips filters">
        <span style={{ fontWeight: 600, marginRight: 4 }}>Danh mục:</span>
        {[{ slug: '', name: 'Tất cả' }, ...categories].map(c => (
          <button
            key={c.slug}
            className="chip"
            type="button"
            aria-pressed={category === c.slug}
            onClick={() => updateParams({ category: c.slug, brand: [], ram: '' })}
          >
            {c.shortName || c.name}
          </button>
        ))}
      </div>

      {/* Lọc Thương hiệu */}
      {uniqueBrands.length > 0 && (
        <div className="chips filters">
          <span style={{ fontWeight: 600, marginRight: 4 }}>Hãng:</span>
          {uniqueBrands.map(b => (
            <button
              key={b}
              className="chip"
              type="button"
              aria-pressed={brandParam.includes(b)}
              onClick={() => toggleArrayFilter('brand', brandParam, b)}
            >
              {b}
            </button>
          ))}
        </div>
      )}

      {/* Lọc dung lượng RAM (Chọn đơn) */}
      {(!category || category === 'phone' || category === 'laptop') && (
        <div className="chips filters">
          <span style={{ fontWeight: 600, marginRight: 4 }}>RAM:</span>
          {RAM_OPTIONS.map(r => (
            <button
              key={r}
              className="chip"
              type="button"
              aria-pressed={ramParam === r}
              onClick={() => updateParams({ ram: ramParam === r ? '' : r })}
            >
              {r}
            </button>
          ))}
        </div>
      )}

      {/* Lọc Khoảng giá & Tồn kho */}
      <div className="chips filters" style={{ gap: 12 }}>
        <span style={{ fontWeight: 600 }}>Mức giá:</span>
        {PRICE_RANGES.map((r, i) => {
          const isActive = minPrice === r.min && maxPrice === r.max;
          return (
            <button
              key={i}
              className="chip"
              type="button"
              aria-pressed={isActive}
              onClick={() => updateParams({ minPrice: r.min, maxPrice: r.max })}
            >
              {r.label}
            </button>
          );
        })}

        <form onSubmit={applyCustomPrice} style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 8 }}>
          <input
            type="number"
            placeholder="Giá từ"
            value={customMin}
            onChange={e => setCustomMin(e.target.value)}
            style={{ width: 100, padding: '4px 8px', borderRadius: 6, border: '1px solid var(--edge)' }}
          />
          <span>-</span>
          <input
            type="number"
            placeholder="Đến"
            value={customMax}
            onChange={e => setCustomMax(e.target.value)}
            style={{ width: 100, padding: '4px 8px', borderRadius: 6, border: '1px solid var(--edge)' }}
          />
          <button className="chip" type="submit">Lọc giá</button>
        </form>

        <label className="check" style={{ marginLeft: 'auto', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={inStock}
            onChange={e => updateParams({ inStock: e.target.checked })}
          />
          <b>Chỉ xem sản phẩm còn hàng tại địa phương</b>
        </label>
      </div>

      {/* Thanh hiển thị điều kiện đang lọc */}
      {(q || brandParam.length > 0 || ramParam || minPrice || maxPrice || inStock) && (
        <p className="note" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span>
            Đang lọc: {q && `Từ khóa "${q}" · `}
            {brandParam.length > 0 && `Hãng: ${brandParam.join(', ')} · `}
            {ramParam && `RAM: ${ramParam} · `}
            {(minPrice || maxPrice) && `Giá: ${minPrice ? vnd(minPrice) : '0'} - ${maxPrice ? vnd(maxPrice) : '∞'} · `}
            {inStock && `Còn hàng tại khu vực`}
          </span>
          <button className="link" type="button" onClick={resetAll}>Bỏ tất cả bộ lọc</button>
        </p>
      )}

      {loading && <div className="panel state" role="status">Đang tải sản phẩm…</div>}

      {status === 'failed' && (
        <div className="panel state" role="alert">
          <b>Không tải được sản phẩm.</b>
          <span>{error}</span>
          <button className="primary" type="button" onClick={() => dispatch(fetchProducts({ params: { ...filters, page: 1, limit: PAGE_SIZE } }))}>
            Thử lại
          </button>
        </div>
      )}

      {!loading && status === 'succeeded' && items.length === 0 && (
        <div className="empty">
          <b>Không tìm thấy sản phẩm phù hợp với bộ lọc.</b>
          <button className="link" type="button" onClick={resetAll}>Xem tất cả sản phẩm</button>
        </div>
      )}

      {items.length > 0 && !loading && (
        <div className="grid">
          {items.map(p => <ProductCard key={p.id} p={p} />)}
        </div>
      )}

      {page < pages && !loading && (
        <button className="more" type="button" disabled={appending} onClick={loadMore}>
          {appending ? 'Đang tải…' : `Xem thêm ${Math.min(PAGE_SIZE, total - items.length)} sản phẩm`}
        </button>
      )}
    </section>
  );
}
