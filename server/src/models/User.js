const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Vui lòng nhập tên'], trim: true, maxlength: 80 },
  email: {
    type: String, required: [true, 'Vui lòng nhập email'], unique: true, lowercase: true, trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Email không hợp lệ'],
  },
  password: { type: String, required: true, minlength: [6, 'Mật khẩu tối thiểu 6 ký tự'], select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
}, { timestamps: true });

userSchema.pre('save', async function hash(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = function compare(plainText) {
  return bcrypt.compare(plainText, this.password);
};

userSchema.set('toJSON', { transform: (_doc, ret) => { delete ret.password; delete ret.__v; ret.id = String(ret._id); return ret; } });

module.exports = mongoose.model('User', userSchema);
