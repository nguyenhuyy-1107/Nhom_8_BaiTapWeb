require('dotenv').config();

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 4000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hh-store',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigin: process.env.CLIENT_ORIGIN || '',
};
env.isProd = env.nodeEnv === 'production';

if (!env.jwtSecret || env.jwtSecret.length < 16) {
  if (env.isProd) throw new Error('Thiếu JWT_SECRET (tối thiểu 16 ký tự) trong biến môi trường.');
  env.jwtSecret = 'dev-only-secret-change-me';
  console.warn('[cảnh báo] Chưa đặt JWT_SECRET, đang dùng khóa tạm cho môi trường dev.');
}
if (env.isProd && !process.env.MONGODB_URI) throw new Error('Thiếu MONGODB_URI trong biến môi trường.');

module.exports = env;
