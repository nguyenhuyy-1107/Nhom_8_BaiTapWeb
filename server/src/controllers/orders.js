const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { validateBody, rules } = require('../utils/validate');
const { escapeRegex } = require('../utils/text');
const { toListItem } = require('../services/catalog');
const { COUPONS, CITY_NAMES, ORDER_STATUS, STATUS_FLOW, shippingFeeFor } = require('../config/shop');

const PHONE = /^(0|\+84)\d{9}$/;
const cleanPhone = v => String(v || '').replace(/[\s.-]/g, '');
const makeCode = () => `DH${Date.now().toString().slice(-7)}${Math.floor(Math.random() * 90 + 10)}`;

// ---- Tồn kho: trừ khi đặt, cộng lại khi hủy ----

async function releaseStock(items, city) {
  await Promise.all(items.map(it =>
    Product.updateOne({ _id: it.product }, { $inc: { [`stock.${city}`]: it.qty } })));
}

async function reserveStock(items, city) {
  const done = [];
  for (const it of items) {
    // Điều kiện "stock >= qty" nằm ngay trong câu lệnh update nên 2 người đặt cùng lúc cũng không bị âm kho
    const r = await Product.updateOne(
      { _id: it.product, [`stock.${city}`]: { $gte: it.qty } },
      { $inc: { [`stock.${city}`]: -it.qty } },
    );
    if (r.modifiedCount === 0) {
      await releaseStock(done, city);
      throw new AppError(409, `"${it.name}" không đủ hàng tại ${CITY_NAMES[city]}.`);
    }
    done.push(it);
  }
}

// ---- Kiểm tra dữ liệu gửi lên ----

function parseItems(list) {
  if (!Array.isArray(list) || list.length === 0) throw new AppError(400, 'Giỏ hàng đang trống.');
  if (list.length > 50) throw new AppError(400, 'Một đơn hàng tối đa 50 loại sản phẩm.');
  const qtyById = new Map();
  for (const it of list) {
    const id = String(it?.id ?? it?.product ?? '');
    const qty = Number(it?.qty);
    if (!mongoose.isValidObjectId(id) || !Number.isInteger(qty) || qty < 1 || qty > 99) {
      throw new AppError(400, 'Sản phẩm trong giỏ không hợp lệ.', [{ field: 'items', message: 'Mỗi sản phẩm cần id hợp lệ và số lượng từ 1 đến 99' }]);
    }
    qtyById.set(id, Math.min((qtyById.get(id) || 0) + qty, 99));
  }
  return qtyById;
}

function validateCustomer(c) {
  if (!c || typeof c !== 'object') throw new AppError(400, 'Thiếu thông tin người nhận.');
  validateBody(c, {
    name: rules.text('Họ tên người nhận', { min: 2, max: 80 }),
    phone: v => (PHONE.test(cleanPhone(v)) ? undefined : 'Số điện thoại không hợp lệ (10 chữ số, bắt đầu bằng 0)'),
    email: v => (!v ? undefined : rules.email(v)),
    city: v => (CITY_NAMES[v] ? undefined : 'Khu vực giao hàng không hợp lệ'),
    address: rules.text('Địa chỉ nhận hàng', { min: 5, max: 300 }),
    note: v => (v === undefined || v === null || (typeof v === 'string' && v.length <= 300) ? undefined : 'Ghi chú tối đa 300 ký tự'),
  });
}

// ---- Người dùng ----

// POST /api/orders  — đặt hàng. Giá và tổng tiền được tính lại từ DB, không tin số client gửi.
exports.create = asyncHandler(async (req, res) => {
  const { customer, items, couponCode } = req.body || {};
  validateCustomer(customer);
  const qtyById = parseItems(items);

  const products = await Product.find({ _id: { $in: [...qtyById.keys()] } }).populate('category');
  if (products.length !== qtyById.size) throw new AppError(400, 'Có sản phẩm không còn bán, vui lòng cập nhật lại giỏ hàng.');

  const orderItems = products.map(p => ({
    product: p._id, name: p.name, brand: p.brand, image: toListItem(p).image, price: p.price, qty: qtyById.get(p.id),
  }));
  const subtotal = orderItems.reduce((s, i) => s + i.price * i.qty, 0);
  const shippingFee = shippingFeeFor(subtotal);

  const code = String(couponCode || '').trim().toUpperCase();
  let discountAmount = 0;
  if (code) {
    if (!COUPONS[code]) throw new AppError(400, 'Mã giảm giá không hợp lệ.');
    discountAmount = COUPONS[code](subtotal);
    if (discountAmount <= 0) throw new AppError(400, 'Đơn hàng chưa đủ điều kiện áp dụng mã này.');
  }

  const city = customer.city;
  await reserveStock(orderItems, city);
  try {
    const order = await Order.create({
      code: makeCode(),
      user: req.user._id,
      customer: {
        name: customer.name, phone: cleanPhone(customer.phone), email: customer.email || req.user.email,
        city, address: customer.address, note: customer.note || '',
      },
      items: orderItems,
      subtotal,
      shippingFee,
      discountAmount,
      couponCode: code,
      total: Math.max(0, subtotal + shippingFee - discountAmount),
    });
    res.status(201).json(order);
  } catch (err) {
    await releaseStock(orderItems, city); // lưu đơn lỗi thì trả lại kho
    throw err;
  }
});

// GET /api/orders/me — lịch sử đơn của chính mình
exports.mine = asyncHandler(async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100));
});

async function findAllowed(req) {
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError(404, 'Không tìm thấy đơn hàng.');
  if (order.user.toString() !== req.user.id && req.user.role !== 'admin') throw new AppError(403, 'Bạn không có quyền xem đơn hàng này.');
  return order;
}

// GET /api/orders/:id — chủ đơn hoặc admin
exports.detail = asyncHandler(async (req, res) => res.json(await findAllowed(req)));

// PATCH /api/orders/:id/cancel — người dùng chỉ hủy được khi đơn còn "Đang xử lý"
exports.cancel = asyncHandler(async (req, res) => {
  const order = await findAllowed(req);
  if (order.status !== ORDER_STATUS.PENDING) throw new AppError(400, `Đơn đang ở trạng thái "${order.status}", không thể hủy.`);
  // Cập nhật có điều kiện để tránh bấm hủy 2 lần bị cộng kho 2 lần
  const updated = await Order.findOneAndUpdate(
    { _id: order._id, status: ORDER_STATUS.PENDING },
    { status: ORDER_STATUS.CANCELED },
    { new: true },
  );
  if (!updated) throw new AppError(409, 'Đơn hàng vừa được cập nhật, vui lòng tải lại.');
  await releaseStock(updated.items, updated.customer.city);
  res.json(updated);
});

// ---- Quản trị ----

// GET /api/orders?status=&q=&page=&limit=
exports.list = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status && Object.values(ORDER_STATUS).includes(req.query.status)) filter.status = req.query.status;
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(String(req.query.q).trim()), 'i');
    filter.$or = [{ code: rx }, { 'customer.phone': rx }, { 'customer.name': rx }];
  }
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const [items, total] = await Promise.all([
    Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Order.countDocuments(filter),
  ]);
  res.json({ items, total, page, limit, pages: Math.ceil(total / limit) });
});

// PATCH /api/orders/:id/status  { status }
exports.setStatus = asyncHandler(async (req, res) => {
  const next = req.body?.status;
  if (!Object.values(ORDER_STATUS).includes(next)) throw new AppError(400, 'Trạng thái không hợp lệ.');
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError(404, 'Không tìm thấy đơn hàng.');
  if (!STATUS_FLOW[order.status].includes(next)) throw new AppError(400, `Không thể chuyển từ "${order.status}" sang "${next}".`);

  const updated = await Order.findOneAndUpdate({ _id: order._id, status: order.status }, { status: next }, { new: true })
    .populate('user', 'name email');
  if (!updated) throw new AppError(409, 'Đơn hàng vừa được cập nhật, vui lòng tải lại.');
  if (next === ORDER_STATUS.CANCELED) await releaseStock(updated.items, updated.customer.city);
  res.json(updated);
});
