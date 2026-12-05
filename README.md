# H&H Store

Website bán điện thoại, laptop, đồng hồ thông minh, tai nghe. 70 sản phẩm mẫu, chọn Hà Nội / TP. Hồ Chí Minh để xem tồn kho, có đăng ký / đăng nhập, đánh giá sản phẩm và trang quản trị.
Demo: https://hh-store-xcfu.onrender.com (Có thể khởi động chậm)

## Tính năng 
### Tìm kiếm, lọc và sắp xếp
- Tìm theo từ khóa, không phân biệt chữ hoa thường và dấu tiếng Việt 
- Lọc theo danh mục, hãng, RAM, khoảng giá
- Sắp xếp: mặc định, giá thấp đến cao, giá cao đến thấp, giảm nhiều nhất.

### Tồn kho theo thành phố và giao diện
- Có thể chọn thành phố phù hợp với bản thân(Hà Nội - Hồ Chí Minh). Số lượng sản phẩm và bộ lọc sẽ được dựa theo thành phố đã chọn
- Chuyển giao diện sáng/ tối linh hoạt 

### Đánh giá sản phẩm
- Người dùng có thể đánh giá cho sản phẩm 
- Mỗi người chỉ đánh giá một lần cho mỗi sản phẩm.
- Điểm số và đánh giá được cập nhật theo thời gian thực 

### Giỏ hàng
- Giỏ hàng lưu trên trình duyệt, tải lại trang không mất. Biểu tượng giỏ ở đầu trang hiển thị số lượng sản phẩm.
- Tăng, giảm hoặc nhập số lượng (không vượt quá tồn kho, tối đa 99), xóa từng sản phẩm hoặc xóa tất cả.
- Hiển thị tạm tính, phí vận chuyển và tổng cộng. Phí vận chuyển 30.000đ, miễn phí cho đơn từ 500.000đ và có gợi ý cần mua thêm bao nhiêu để được miễn phí.

### Đặt hàng
- Cần đăng nhập để thanh toán. Thông tin người nhận được điền sẵn từ tài khoản.
- Nhập họ tên, số điện thoại (10 chữ số, bắt đầu bằng 0), email, thành phố giao hàng, địa chỉ chi tiết và ghi chú. Dữ liệu được kiểm tra cả ở giao diện lẫn máy chủ.
- Thanh toán khi nhận hàng (COD).
- Tồn kho *trừ khi đặt hàng* và *cộng lại khi đơn bị hủy*
- Sau khi đặt, hiện trang xác nhận kèm mã đơn dạng `DHxxxxxxxxx` và tóm tắt đơn.

### Tài khoản
- Đăng ký: Mật khẩu từ 6 đến 72 ký tự, Email không được trùng
- Giới hạn số lần đăng nhập và đăng ký (30 lần mỗi 15 phút) để chống dò mật khẩu.
- *Tài khoản của tôi*: xem lại thông tin các nhân hoặc thay đổi thông tin khi cần
- *Đơn hàng*: xem lịch sử các đơn đã đặt, trạng thái đơn hàng

### Quản trị viên
Truy cập `admin` bằng tài khoản có quyền admin.
- *Sản phẩm:* thêm, sửa, xóa. Nhập tên, hãng, danh mục, giá bán, giá gốc, tồn kho Hà Nội, tồn kho TP.HCM,ảnh, mô tả và đánh dấu sản phẩm nổi bật
- *Đơn hàng:* xem danh sách có phân trang, tìm theo mã đơn / tên / số điện thoại, lọc theo trạng thái, xem thông tin khách hàng và đổi trạng thái đơn theo thứ tự cho phép:
  Đang xử lý → Đã xác nhận → Đang giao → Đã giao. Có thể hủy đơn trước khi giao và kho sẽ được hoàn lại.
- *Người dùng:* xem danh sách người dùng và đổi vai trò giữa Khách hàng và Quản trị (không tự đổi quyền của chính mình).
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
│  └─ data                 Nạp dữ liệu
└─ render.yaml             Cấu hình deploy

## Hướng dẫn sử dụng

### 1. Cài đặt và chạy

Cần Node.js >= 18 và MongoDB 

*Cài thư viện*

```bash
npm run install:all


*Tạo file `server/.env`*

```env
MONGODB_URI=mongodb://127.0.0.1:27017/hh-store
JWT_SECRET=mot-chuoi-bi-mat-it-nhat-16-ky-tu
ADMIN_EMAIL=admin@gmail.com
ADMIN_PASSWORD=mat-khau-admin
```

*Nạp dữ liệu mẫu và chạy*

```bash
npm run seed          
npm run dev:server    
npm run dev:client    

### 2. Tài khoản
| Admin | Email và mật khẩu đặt trong `ADMIN_EMAIL`, `ADMIN_PASSWORD` |
| Người dùng thử | `guest@gmail.com` / `123456` (chỉ có khi chạy ở chế độ phát triển) |

## Thành viên nhóm và công việc

1.Nguyễn Hoàng Gia Huy - B25DCCC079
- Phụ trách Trang chủ 
- Đăng nhập & Đăng ký
- Đánh giá & Bình luận 
- Hồ sơ người dùng.

2.Nguyễn Mạnh Hùng - 
- Phụ trách Giỏ hàng & Thanh toán.
- Quản lý đơn hàng 
- Thiết kế CSDL MongoDB
- Giao diện quản trị 
- Giao diện sáng/tối.

3.Dương Văn Thành - B25DCCC207
- Phụ trách Trang danh sách.
- Trang Chi tiết sản phẩm
- Tính năng Lọc sản phẩm 
- Trang Chi tiết sản phẩm 