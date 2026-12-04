# H&H Store

Website bán điện thoại, laptop, đồng hồ thông minh, tai nghe. 70 sản phẩm mẫu, chọn Hà Nội / TP. Hồ Chí Minh để xem tồn kho, có đăng ký / đăng nhập, đánh giá sản phẩm và trang quản trị.

## Công nghệ

| Phần | Công nghệ |
|---|---|
| Giao diện (`client/`) | React 18, Vite, React Router 6 |
| Quản lý state | Context API (đăng nhập), Redux Toolkit (sản phẩm, danh mục, thành phố, giỏ hàng) |
| Máy chủ (`server/`) | Node.js, Express (REST API, middleware xử lý lỗi) |
| Cơ sở dữ liệu | MongoDB + Mongoose |
| Bảo mật | JWT, bcrypt (thư viện `bcryptjs`), phân quyền user/admin, helmet, giới hạn số lần đăng nhập |

## Cấu trúc thư mục

```
hh-store/
├─ client/                 Giao diện React
│  └─ src/
│     ├─ pages/            Home, Products, ProductDetail, Login, Register, Profile, Admin, NotFound
│     ├─ components/       Layout, Header, ProductCard, ProtectedRoute, Icon
│     ├─ context/          AuthContext (đăng nhập)
│     ├─ store/            Redux: productsSlice, settingsSlice, cartSlice (chỗ trống)
│     └─ api.js            Hàm gọi API duy nhất
├─ server/
│  ├─ src/
│  │  ├─ models/           User, Category, Product, Review, Order
│  │  ├─ controllers/      auth, products, categories, reviews, users, orders
│  │  ├─ routes/           Khai báo đường dẫn API
│  │  ├─ middleware/       auth (JWT + phân quyền), errorHandler, rateLimit
│  │  └─ services/         catalog (ghép dữ liệu), mobileapi (ảnh/thông số thật), art (ảnh minh họa)
│  ├─ scripts/seed.js      Nạp dữ liệu mẫu
│  └─ data/products.json   70 sản phẩm mẫu
└─ render.yaml             Cấu hình deploy
