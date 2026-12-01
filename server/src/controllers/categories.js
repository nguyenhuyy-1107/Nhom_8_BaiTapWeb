const Category = require('../models/Category');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { validateBody, rules } = require('../utils/validate');

exports.list = asyncHandler(async (_req, res) => {
  res.json(await Category.find().sort({ createdAt: 1 }));
});

exports.create = asyncHandler(async (req, res) => {
  validateBody(req.body, { slug: rules.text('Slug', { max: 40 }), name: rules.text('Tên danh mục', { max: 80 }) });
  const { slug, name, shortName } = req.body;
  res.status(201).json(await Category.create({ slug, name, shortName }));
});

exports.update = asyncHandler(async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (!cat) throw new AppError(404, 'Không tìm thấy danh mục.');
  for (const k of ['slug', 'name', 'shortName']) if (req.body[k] !== undefined) cat[k] = req.body[k];
  await cat.save();
  res.json(cat);
});

exports.remove = asyncHandler(async (req, res) => {
  const cat = await Category.findById(req.params.id);
  if (!cat) throw new AppError(404, 'Không tìm thấy danh mục.');
  if (await Product.exists({ category: cat._id })) throw new AppError(409, 'Danh mục còn sản phẩm, hãy chuyển hoặc xóa sản phẩm trước.');
  await cat.deleteOne();
  res.status(204).end();
});
