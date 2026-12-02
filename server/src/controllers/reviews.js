const Review = require('../models/Review');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { validateBody } = require('../utils/validate');

exports.list = asyncHandler(async (req, res) => {
  const rows = await Review.find({ product: req.params.productId }).populate('user', 'name').sort({ createdAt: -1 }).limit(50);
  res.json(rows);
});

exports.create = asyncHandler(async (req, res) => {
  validateBody(req.body, { rating: v => (Number.isInteger(Number(v)) && v >= 1 && v <= 5 ? undefined : 'Số sao từ 1 đến 5') });
  if (!(await Product.exists({ _id: req.params.productId }))) throw new AppError(404, 'Không tìm thấy sản phẩm.');
  if (await Review.exists({ product: req.params.productId, user: req.user._id })) throw new AppError(409, 'Bạn đã đánh giá sản phẩm này rồi.');
  const review = await Review.create({ product: req.params.productId, user: req.user._id, rating: Number(req.body.rating), comment: req.body.comment });
  res.status(201).json(await review.populate('user', 'name'));
});

exports.remove = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError(404, 'Không tìm thấy đánh giá.');
  if (review.user.toString() !== req.user.id && req.user.role !== 'admin') throw new AppError(403, 'Bạn không có quyền xóa đánh giá này.');
  await review.deleteOne();
  res.status(204).end();
});
