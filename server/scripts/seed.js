const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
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

  const reviewFile = path.join(__dirname, '..', 'data', 'reviews.json');
  if (fs.existsSync(reviewFile)) {
    const { users, reviews } = JSON.parse(fs.readFileSync(reviewFile, 'utf8'));
    const passwordHash = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10);
    const now = new Date();
    await User.deleteMany({ email: { $in: users.map(u => u.email) } });
    const created = await User.collection.insertMany(users.map(u => ({ ...u, password: passwordHash, role: 'user', createdAt: now, updatedAt: now, __v: 0 })));
    const userId = Object.fromEntries(users.map((u, i) => [u.email, created.insertedIds[i]]));
    const productId = Object.fromEntries((await Product.find({}, 'code')).map(p => [p.code, p._id]));
    const docs = reviews.filter(r => productId[r.code]).map(r => {
      const at = new Date(Date.now() - r.daysAgo * 86400000);
      return { product: productId[r.code], user: userId[r.user], rating: r.rating, comment: r.comment, createdAt: at, updatedAt: at, __v: 0 };
    });
    await Review.collection.insertMany(docs);
    console.log(`Đã nạp ${docs.length} đánh giá mẫu`);
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminPassword) await ensureUser({ name: 'Admin', email: process.env.ADMIN_EMAIL || 'admin@gmail.com', password: 123456, role: 'admin' });
  else console.log('Bỏ qua tạo admin: chưa đặt ADMIN_PASSWORD trong .env');
  if (!env.isProd) await ensureUser({ name: 'Guest', email: 'guest@gmail.com', password: '123456', role: 'user' });

  await mongoose.disconnect();
})().catch(err => { console.error(err); process.exit(1); });
