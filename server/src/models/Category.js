const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  shortName: { type: String, trim: true },
}, { timestamps: true });

module.exports = mongoose.model('Category', categorySchema);
