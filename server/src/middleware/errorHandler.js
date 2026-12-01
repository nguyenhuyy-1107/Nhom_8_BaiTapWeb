const env = require('../config/env');
const AppError = require('../utils/AppError');

const notFound = (req, _res, next) => next(new AppError(404, `Không tìm thấy ${req.method} ${req.originalUrl}`));

function errorHandler(err, req, res, _next) {
  let status = err.status || 500;
  let message = err.message;
  let details = err.details;

  if (err.name === 'ValidationError' && err.errors) {
    status = 400; message = 'Dữ liệu không hợp lệ';
    details = Object.values(err.errors).map(e => ({ field: e.path, message: e.message }));
  } else if (err.name === 'CastError') {
    status = 400; message = `Giá trị không hợp lệ: ${err.path}`;
  } else if (err.code === 11000) {
    status = 409; message = `Đã tồn tại: ${Object.keys(err.keyValue || {}).join(', ') || 'dữ liệu'}`;
  } else if (err.name === 'TokenExpiredError') {
    status = 401; message = 'Phiên đăng nhập đã hết hạn.';
  } else if (err.name === 'JsonWebTokenError') {
    status = 401; message = 'Token không hợp lệ.';
  } else if (err.type === 'entity.parse.failed') {
    status = 400; message = 'JSON gửi lên không hợp lệ.';
  } else if (err.type === 'entity.too.large') {
    status = 413; message = 'Dữ liệu gửi lên quá lớn.';
  }

  if (status >= 500) {
    console.error(err);
    if (env.isProd) message = 'Lỗi máy chủ';
  }
  res.status(status).json({ error: message, ...(details ? { details } : {}) });
}

module.exports = { notFound, errorHandler };
