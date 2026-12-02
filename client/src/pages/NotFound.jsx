import { Link } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Không tìm thấy trang');
  return (
    <div className="panel state" role="status">
      <b>Không tìm thấy trang này.</b>
      <Link className="primary" to="/">Về trang chủ</Link>
    </div>
  );
}
