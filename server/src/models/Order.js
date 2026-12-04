const mongoose = require('mongoose');
const { CITY_NAMES, ORDER_STATUS } = require('../config/shop');

// Lưu "ảnh chụp" sản phẩm lúc đặt (tên, giá, ảnh) để sau này sản phẩm đổi giá/xóa thì đơn cũ vẫn đúng.
const itemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  brand: { type: String, default: '' },
  image: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  qty: { type: Number, required: true, min: 1, max: 99 },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  customer: {
    name: { type: String, required: [true, 'Vui lòng nhập tên người nhận'], trim: true, maxlength: 80 },
    phone: { type: String, required: [true, 'Vui lòng nhập số điện thoại'], trim: true },
    email: { type: String, trim: true, lowercase: true, default: '' },
    city: { type: String, enum: Object.keys(CITY_NAMES), required: true },
    address: { type: String, required: [true, 'Vui lòng nhập địa chỉ'], trim: true, maxlength: 300 },
    note: { type: String, trim: true, maxlength: 300, default: '' },
  },
  items: {
    type: [itemSchema],
    validate: { validator: v => v.length > 0, message: 'Đơn hàng phải có ít nhất 1 sản phẩm' },
  },
  subtotal: { type: Number, required: true, min: 0 },
  shippingFee: { type: Number, required: true, min: 0 },
  discountAmount: { type: Number, default: 0, min: 0 },
  couponCode: { type: String, default: '' },
  total: { type: Number, required: true, min: 0 },
  paymentMethod: { type: String, enum: ['COD'], default: 'COD' },
  status: { type: String, enum: Object.values(ORDER_STATUS), default: ORDER_STATUS.PENDING, index: true },
}, { timestamps: true });

orderSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    if (ret.customer) ret.customer.cityName = CITY_NAMES[ret.customer.city] || ret.customer.city;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Order', orderSchema);
