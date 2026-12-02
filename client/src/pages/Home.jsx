import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Icon from '../components/Icon';
import ProductCard from '../components/ProductCard';
import { fetchFeatured } from '../store/productsSlice';
import { vnd } from '../utils/format';
import useDocumentTitle from '../hooks/useDocumentTitle';

const pad = n => String(n).padStart(2, '0');

function pickDaily(featured) {
  const now = new Date();
  const day = Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
  const rotate = a => (a.length ? a.slice(day % a.length).concat(a.slice(0, day % a.length)) : a);
  const slugs = [...new Set(featured.map(p => p.category.slug))];
  const heroes = slugs.map(s => rotate(featured.filter(p => p.category.slug === s))[0]).filter(Boolean);
  const picks = rotate(featured.filter(p => !heroes.includes(p))).slice(0, 5);
  return { heroes, picks, label: `${pad(now.getDate())}/${pad(now.getMonth() + 1)}` };
}

export default function Home() {
  useDocumentTitle('');
  const dispatch = useDispatch();
  const categories = useSelector(s => s.products.categories);
  const { featured, featuredStatus } = useSelector(s => s.products);
  const [hero, setHero] = useState(0);

  useEffect(() => { dispatch(fetchFeatured()); }, [dispatch]);

  const { heroes, picks, label } = useMemo(() => pickDaily(featured), [featured]);
  const best = useMemo(() => {
    const out = {};
    for (const p of featured) out[p.category.slug] = Math.max(out[p.category.slug] || 0, p.discount);
    return out;
  }, [featured]);
  const names = useMemo(() => Object.fromEntries(featured.map(p => [p.category.slug, p.category.shortName])), [featured]);

  const current = heroes[hero % Math.max(heroes.length, 1)];
  const step = d => setHero(h => (h + d + heroes.length) % heroes.length);

  return (
    <>
      <div className="top">
        <nav className="panel cats" aria-label="Danh mục sản phẩm">
          {categories.map(c => (
            <Link key={c.slug} className="cat" to={`/products?category=${c.slug}`}>
              <Icon id={c.slug} /><span>{c.shortName || c.name}</span><Icon id="chev" className="chev" />
            </Link>
          ))}
        </nav>

        <section className="panel feature" aria-label="Deal hôm nay">
          <div id="hero" aria-live="polite">
            {featuredStatus === 'failed' && (
              <div className="state"><b>Không tải được sản phẩm.</b>
                <button className="primary" type="button" onClick={() => dispatch(fetchFeatured())}>Thử lại</button></div>
            )}
            {featuredStatus !== 'failed' && !current && <div className="state">Đang tải sản phẩm…</div>}
            {current && (
              <Link className="hero" to={`/products/${current.id}`}>
                <span>
                  <span className="badge">Deal hôm nay</span>
                  <h2>{current.name}</h2>
                  <span className="big">{vnd(current.price)}</span>
                  {current.discount > 0 && <span><s>{vnd(current.oldPrice)}</s> · Giảm {current.discount}%</span>}
                  <span className="cta">XEM CHI TIẾT</span>
                </span>
                <span className="photo"><img src={current.image} alt={current.name} /></span>
              </Link>
            )}
          </div>
          {heroes.length > 1 && (
            <>
              <button className="arrow prev" type="button" aria-label="Sản phẩm trước" onClick={() => step(-1)}><Icon id="chev" /></button>
              <button className="arrow next" type="button" aria-label="Sản phẩm tiếp theo" onClick={() => step(1)}><Icon id="chev" /></button>
              <div className="dots" aria-hidden="true">{heroes.map((h, i) => <i key={h.id} className={i === hero ? 'on' : ''} />)}</div>
            </>
          )}
        </section>
      </div>

      {featured.length > 0 && (
        <div className="wide">
          <strong>H&amp;H SALE<em>CUỐI TUẦN</em></strong>
          {Object.keys(best).map(s => <span key={s} className="pill">{names[s]} giảm đến<b>{best[s]}%</b></span>)}
          <span className="wide-end">27–30 tháng 11<Link className="cta" to="/products">XEM NGAY</Link></span>
        </div>
      )}

      {picks.length > 0 && (
        <section className="block">
          <h2>Nổi bật hôm nay <span>{label}</span></h2>
          <div className="picks">{picks.map(p => <ProductCard key={p.id} p={p} />)}</div>
        </section>
      )}

      <div className="more-row"><Link className="more" to="/products">Xem tất cả sản phẩm</Link></div>
    </>
  );
}
