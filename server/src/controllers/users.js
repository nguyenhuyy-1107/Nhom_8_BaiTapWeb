const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (_req, res) => res.json(await User.find().sort({ createdAt: -1 })));

exports.setRole = asyncHandler(async (req, res) => {
  if (!['user', 'admin'].includes(req.body.role)) throw new AppError(400, 'Vai trò phải là "user" hoặc "admin".');
  if (req.params.id === req.user.id) throw new AppError(400, 'Không thể tự đổi vai trò của chính mình.');
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError(404, 'Không tìm thấy người dùng.');
  user.role = req.body.role;
  await user.save();
  res.json(user);
});
