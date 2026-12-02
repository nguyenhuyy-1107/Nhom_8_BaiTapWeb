const AppError = require('./AppError');

function validateBody(body, rules) {
  const details = [];
  for (const [field, check] of Object.entries(rules)) {
    const message = check(body?.[field], body);
    if (message) details.push({ field, message });
  }
  if (details.length) throw new AppError(400, 'Dữ liệu không hợp lệ', details);
}

const rules = {
  text: (label, { min = 1, max = 200 } = {}) => v =>
    typeof v !== 'string' || v.trim().length < min ? `${label} là bắt buộc`
      : v.length > max ? `${label} tối đa ${max} ký tự` : undefined,
  email: v => (typeof v === 'string' && /^\S+@\S+\.\S+$/.test(v) ? undefined : 'Email không hợp lệ'),
  password: v => (typeof v === 'string' && v.length >= 6 && v.length <= 72 ? undefined : 'Mật khẩu từ 6 đến 72 ký tự'),
  money: label => v => (Number.isFinite(Number(v)) && Number(v) >= 0 && v !== '' && v !== null ? undefined : `${label} phải là số không âm`),
};

module.exports = { validateBody, rules };
