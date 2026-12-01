import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Sprite } from './Icon';
import Header from './Header';
import { fetchCategories } from '../store/productsSlice';

export default function Layout() {
  const dispatch = useDispatch();
  const { pathname } = useLocation();

  useEffect(() => { dispatch(fetchCategories()); }, [dispatch]);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <>
      <Sprite />
      <Header />
      <div className="stage">
        <div className="gutter">
          <main className="sheet inner gutter"><Outlet /></main>
        </div>
      </div>
      <footer className="gutter">
        <div className="inner">H&amp;H. Website mẫu: giá, tồn kho và chương trình khuyến mãi là dữ liệu minh họa.</div>
      </footer>
    </>
  );
}
