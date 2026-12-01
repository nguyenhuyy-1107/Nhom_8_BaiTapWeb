const mongoose = require('mongoose');
const { plain } = require('../utils/text');

const productSchema = new mongoose.Schema({
  code: { type: Number, unique: true, sparse: true },
  name: { type: String, required: [true, 'Vui lòng nhập tên sản phẩm'], trim: true },
  brand: { type: String, required: true, trim: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: [true, 'Vui lòng chọn danh mục'], index: true },
  price: { type: Number, required: true, min: [0, 'Giá không được âm'] },
  oldPrice: { type: Number, min: 0, default: 0 },
  discount: { type: Number, default: 0, index: true },
  color: { type: String, default: '#888888' },
  featured: { type: Boolean, default: false },
  stock: {
    hn: { type: Number, min: 0, default: 0 },
    hcm: { type: Number, min: 0, default: 0 },
  },
  specs: { type: mongoose.Schema.Types.Mixed, default: {} },
  images: { type: [String], default: [] },
  description: { type: String, default: '' },
  apiName: String,
  mobileApiId: Number,
  searchKey: { type: String, index: true },
}, { timestamps: true });

productSchema.pre('validate', function derive(next) {
  this.discount = this.oldPrice > this.price ? Math.round((1 - this.price / this.oldPrice) * 100) : 0;
  this.searchKey = plain(`${this.name} ${this.brand}`);
  next();
});

productSchema.index({ price: 1 });

module.exports = mongoose.model('Product', productSchema);
