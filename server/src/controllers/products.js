const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');
const mongoose = require('mongoose');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { validateBody, rules } = require('../utils/validate');
const { plain, escapeRegex } = require('../utils/text');
const { toListItem, toDetail } = require('../services/catalog');

const SORTS = { asc: { price: 1 }, desc: { price: -1 }, off: { discount: -1, price: 1 } };
const num = v => (v === undefined || v === '' ? undefined : Number(v));

function toArray(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val.flatMap(v => String(v).split(',')).map(s => s.trim()).filter(Boolean);
  return String(val).split(',').map(s => s.trim()).filter(Boolean);
}

async function buildFilter(query) {
  const filter = {};

  if (query.category) {
    const cat = await Category.findOne({ slug: String(query.category) });
    filter.category = cat ? cat._id : null;
  }

  const brands = toArray(query.brand);
  if (brands.length > 0) {
    filter.brand = { $in: brands.map(b => new RegExp(`^${escapeRegex(b)}$`, 'i')) };
  }

  const rams = toArray(query.ram);
  if (rams.length > 0) {
    filter['specs.RAM'] = { $in: rams.map(r => new RegExp(escapeRegex(r), 'i')) };
  }

  if (query.q) {
    const words = plain(query.q).split(/\s+/).filter(Boolean);
    if (words.length) filter.$and = words.map(w => ({ searchKey: new RegExp(escapeRegex(w)) }));
  }

  const min = num(query.minPrice), max = num(query.maxPrice);
  if (Number.isFinite(min) || Number.isFinite(max)) {
    filter.price = {};
    if (Number.isFinite(min)) filter.price.$gte = min;
    if (Number.isFinite(max)) filter.price.$lte = max;
  }

  if (query.featured === 'true') filter.featured = true;

  if (query.inStock === 'true' && ['hn', 'hcm'].includes(query.city)) {
    filter[`stock.${query.city}`] = { $gt: 0 };
  }

  return filter;
}

exports.list = asyncHandler(async (req, res) => {
  const filter = await buildFilter(req.query);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

  const [rows, total] = await Promise.all([
    Product.find(filter)
      .populate('category')
      .sort(SORTS[req.query.sort] || { code: 1, createdAt: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({ items: rows.map(toListItem), total, page, limit, pages: Math.ceil(total / limit) });
});

exports.featured = asyncHandler(async (_req, res) => {
  const rows = await Product.find({ featured: true }).populate('category').sort({ code: 1 }).limit(60);
  res.json(rows.map(toListItem));
});

exports.brands = asyncHandler(async (_req, res) => res.json((await Product.distinct('brand')).sort()));

exports.detail = asyncHandler(async (req, res) => {
  const p = await Product.findById(req.params.id).populate('category');
  if (!p) throw new AppError(404, 'Không tìm thấy sản phẩm.');
  const [item, [stats]] = await Promise.all([
    toDetail(p),
    Review.aggregate([{ $match: { product: p._id } }, { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } }]),
  ]);
  res.json({ ...item, rating: { average: stats ? Math.round(stats.avg * 10) / 10 : 0, count: stats?.count || 0 } });
});

const FIELDS = ['name', 'brand', 'price', 'oldPrice', 'color', 'featured', 'stock', 'specs', 'images', 'description', 'apiName', 'mobileApiId'];

async function resolveCategory(value) {
  if (!value) return undefined;
  const cat = mongoose.isValidObjectId(value) ? await Category.findById(value) : await Category.findOne({ slug: value });
  if (!cat) throw new AppError(400, 'Danh mục không tồn tại.', [{ field: 'category', message: 'Danh mục không tồn tại' }]);
  return cat._id;
}

const checkImages = v => (v === undefined || (Array.isArray(v) && v.length <= 10 && v.every(s => typeof s === 'string' && /^(https?:\/\/|\/)\S+$/.test(s) && s.length < 2000))
  ? undefined : 'Ảnh phải là mảng tối đa 10 đường dẫn http(s) hoặc bắt đầu bằng "/"');

exports.create = asyncHandler(async (req, res) => {
  validateBody(req.body, {
    name: rules.text('Tên sản phẩm'), brand: rules.text('Hãng', { max: 60 }), category: v => (v ? undefined : 'Vui lòng chọn danh mục'),
    price: rules.money('Giá'), images: checkImages,
  });
  const data = Object.fromEntries(FIELDS.filter(k => req.body[k] !== undefined).map(k => [k, req.body[k]]));
  data.category = await resolveCategory(req.body.category);
  const created = await Product.create(data);
  res.status(201).json(toListItem(await created.populate('category')));
});

exports.update = asyncHandler(async (req, res) => {
  validateBody(req.body, { images: checkImages });
  const p = await Product.findById(req.params.id);
  if (!p) throw new AppError(404, 'Không tìm thấy sản phẩm.');
  for (const k of FIELDS) if (req.body[k] !== undefined) p[k] = req.body[k];
  if (req.body.category) p.category = await resolveCategory(req.body.category);
  p.markModified('specs');
  await p.save();
  res.json(toListItem(await p.populate('category')));
});

exports.remove = asyncHandler(async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) throw new AppError(404, 'Không tìm thấy sản phẩm.');
  await Promise.all([p.deleteOne(), Review.deleteMany({ product: p._id })]);
  res.status(204).end();
});
