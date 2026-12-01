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
│  │  ├─ models/           User, Category, Product, Review
│  │  ├─ controllers/      auth, products, categories, reviews, users
│  │  ├─ routes/           Khai báo đường dẫn API
│  │  ├─ middleware/       auth (JWT + phân quyền), errorHandler, rateLimit
│  │  └─ services/         catalog (ghép dữ liệu), mobileapi (ảnh/thông số thật), art (ảnh minh họa)
│  ├─ scripts/seed.js      Nạp dữ liệu mẫu
│  └─ data/products.json   70 sản phẩm mẫu
└─ render.yaml             Cấu hình deploy
```

## Chạy trên máy

Cần Node.js 18+ và một MongoDB (cài sẵn, hoặc tài khoản miễn phí trên [MongoDB Atlas](https://www.mongodb.com/atlas)).

```bash
# 1. Cài thư viện
npm run install:all

# 2. Cấu hình máy chủ
cp server/.env.example server/.env
#    mở server/.env, điền MONGODB_URI, JWT_SECRET, ADMIN_PASSWORD

# 3. Nạp dữ liệu mẫu (danh mục, sản phẩm, tài khoản admin; bản dev có thêm demo@hh.vn / 123456)
npm run seed

# 4. Chạy (mở hai terminal)
npm run dev:server     # API tại http://localhost:4000
npm run dev:client     # Giao diện tại http://localhost:5173
```

Mở http://localhost:5173. Đăng nhập admin bằng `ADMIN_EMAIL` / `ADMIN_PASSWORD` đã đặt trong `.env` để vào trang **Quản trị**.

Chạy như bản thật (một cổng duy nhất): `npm run build` rồi `NODE_ENV=production npm start`, mở http://localhost:4000.

## Biến môi trường (`server/.env`)

| Biến | Ý nghĩa |
|---|---|
| `MONGODB_URI` | Chuỗi kết nối MongoDB |
| `JWT_SECRET` | Khóa ký token, chuỗi ngẫu nhiên dài. Bắt buộc khi `NODE_ENV=production` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Tài khoản admin do `npm run seed` tạo |
| `CLIENT_ORIGIN` | Chỉ cần khi giao diện và API ở hai địa chỉ khác nhau |
| `MOBILEAPI_KEY` | Tùy chọn, lấy ảnh/thông số thật từ [MobileAPI.dev](https://mobileapi.dev) |

**Không commit file `.env`** (đã nằm trong `.gitignore`). Chỉ commit `.env.example`.

## API

Mọi đường dẫn bắt đầu bằng `/api`. Lỗi luôn có dạng `{ "error": "...", "details": [...] }`.

| Method | Đường dẫn | Quyền | Mã trả về |
|---|---|---|---|
| POST | `/auth/register` | công khai | 201, 400, 409 |
| POST | `/auth/login` | công khai | 200, 400, 401, 429 |
| GET / PATCH | `/auth/me` | đăng nhập | 200, 401 |
| GET | `/products` | công khai | 200 |
| GET | `/products/featured`, `/products/brands` | công khai | 200 |
| GET | `/products/:id` | công khai | 200, 400, 404 |
| POST | `/products` | admin | 201, 400, 401, 403 |
| PUT | `/products/:id` | admin | 200, 400, 404 |
| DELETE | `/products/:id` | admin | 204, 404 |
| GET / POST / PUT / DELETE | `/categories` | GET công khai, còn lại admin | 200, 201, 204, 409 |
| GET / POST | `/products/:productId/reviews` | GET công khai, POST đăng nhập | 200, 201, 409 |
| DELETE | `/reviews/:id` | chủ đánh giá hoặc admin | 204, 403 |
| GET | `/users` | admin | 200 |
| PATCH | `/users/:id/role` | admin | 200 |

`GET /products` nhận: `category`, `q`, `brand`, `minPrice`, `maxPrice`, `inStock=true&city=hn`, `sort=asc|desc|off`, `page`, `limit`.

## Cơ sở dữ liệu (4 collection)

- `users`: tên, email (duy nhất), mật khẩu đã băm, vai trò.
- `categories`: slug, tên.
- `products`: tên, hãng, giá, tồn kho theo thành phố… **`category` tham chiếu `categories`**.
- `reviews`: số sao, nhận xét. **`product` tham chiếu `products`, `user` tham chiếu `users`**; mỗi người chỉ đánh giá một sản phẩm một lần.

## Chỗ đã chừa để thêm tính năng

**Giỏ hàng**
- `client/src/store/cartSlice.js`: slice Redux đã gắn vào store (`addItem`, `removeItem`, `clearCart`), chưa có giao diện dùng.
- Các dòng `CHỖ TRỐNG` trong `Header.jsx` (nút giỏ), `ProductCard.jsx`, `ProductDetail.jsx` (nút "Thêm vào giỏ"), `App.jsx` (route `/cart`), `Profile.jsx` (đơn hàng).
- `server/src/routes/index.js`: ghi chú hướng tạo `Order` model và `/orders`.

**Bộ lọc**
- Máy chủ đã lọc được theo hãng, khoảng giá, còn hàng tại thành phố (`buildFilter` trong `controllers/products.js`).
- Giao diện: bộ lọc đọc từ địa chỉ trang (`?category=&q=&sort=`). Thêm bộ lọc mới = thêm khóa vào `filters` trong `pages/Products.jsx` và một control ở khối `CHỖ TRỐNG`; `productsSlice.fetchProducts` tự gửi lên API.

## Deploy lên Internet

Cách đơn giản: một dịch vụ [Render](https://render.com) + MongoDB Atlas.

1. Tạo cluster miễn phí trên MongoDB Atlas, lấy chuỗi kết nối, cho phép truy cập từ mọi IP (hoặc IP của Render).
2. Đẩy mã lên GitHub, trên Render chọn **New → Blueprint**, trỏ vào repo (đọc `render.yaml`).
3. Điền `MONGODB_URI`. `JWT_SECRET` được Render tự sinh.
4. Nạp dữ liệu một lần từ máy bạn: đặt `MONGODB_URI` của Atlas vào `server/.env` rồi chạy `npm run seed`.
5. Mở địa chỉ `https://<tên>.onrender.com`.

Gói miễn phí của Render sẽ "ngủ" khi không có người truy cập, lần mở đầu có thể chậm vài chục giây.

## Ảnh và thông số từ MobileAPI.dev (tùy chọn)

Điền `MOBILEAPI_KEY` trong `server/.env`. API chỉ được gọi khi mở trang chi tiết, kết quả lưu ở `server/data/cache/`. Không có khóa hoặc API lỗi thì hiển thị ảnh minh họa và thông số mẫu. Tài liệu API không liệt kê tai nghe, nên tai nghe luôn dùng dữ liệu mẫu. Gói miễn phí giới hạn lượt gọi, đặt `MOBILEAPI_GALLERY=1` để tiết kiệm. Kiểm tra điều khoản của MobileAPI.dev về việc lưu và dùng ảnh trước khi đưa trang lên mạng.

Tên và logo của các hãng thuộc về chủ sở hữu tương ứng. Giá, tồn kho và khuyến mãi là dữ liệu minh họa.
