const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    slug: { type: String, required: true, trim: true },
    tagline: { type: String, default: '', trim: true },
    image: { type: String, default: '/images/vaga-maroon.jpg' },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
);

categorySchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    return ret;
  }
});

module.exports = mongoose.model('Category', categorySchema);
