const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const env = require('../src/config/env');
const User = require('../src/models/User');
const Category = require('../src/models/Category');
const Product = require('../src/models/Product');
const Review = require('../src/models/Review');
const Order = require('../src/models/Order');

const CATEGORIES = [
  { slug: 'phone', name: 'Điện thoại', shortName: 'Điện thoại' },
  { slug: 'laptop', name: 'Laptop', shortName: 'Laptop' },
  { slug: 'watch', name: 'Đồng hồ thông minh', shortName: 'Đồng hồ' },
  { slug: 'earphone', name: 'Tai nghe', shortName: 'Tai nghe' },
];

async function ensureUser(data) {
  if (await User.exists({ email: data.email })) return console.log(`Đã có tài khoản ${data.email}`);
  await User.create(data);
  console.log(`Đã tạo tài khoản ${data.role}: ${data.email}`);
}

(async () => {
  await mongoose.connect(env.mongoUri);
  const items = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'products.json'), 'utf8'));

  await Promise.all([Product.deleteMany({}), Category.deleteMany({}), Review.deleteMany({}), Order.deleteMany({})]);
  const cats = Object.fromEntries((await Category.insertMany(CATEGORIES)).map(c => [c.slug, c._id]));
  for (const p of items) {
    const { id, category, ...rest } = p;
    await Product.create({ ...rest, code: id, category: cats[category] });
  }
  console.log(`Đã nạp ${CATEGORIES.length} danh mục và ${items.length} sản phẩm`);

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminPassword) await ensureUser({ name: 'Quản trị H&H', email: process.env.ADMIN_EMAIL || 'admin@hh.vn', password: adminPassword, role: 'admin' });
  else console.log('Bỏ qua tạo admin: chưa đặt ADMIN_PASSWORD trong .env');
  if (!env.isProd) await ensureUser({ name: 'Khách H&H', email: 'demo@hh.vn', password: '123456', role: 'user' });

  await mongoose.disconnect();
})().catch(err => { console.error(err); process.exit(1); });
