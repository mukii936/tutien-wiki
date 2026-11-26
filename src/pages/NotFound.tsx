import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <p className="font-heading text-sm font-semibold uppercase tracking-wider text-primary">Lỗi 404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Không tìm thấy trang này</h1>
      <p className="mx-auto mt-3 max-w-prose text-muted-fg">Đường dẫn có thể đã đổi, hoặc mục này không còn trong dữ liệu game. Thử tìm bằng Ctrl K.</p>
      <Link to="/" className="btn mt-6 inline-flex">
        Về trang chủ
      </Link>
    </div>
  );
}
