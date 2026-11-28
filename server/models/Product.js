const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, default: 0, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    active: { type: Boolean, default: true },
    featured: { type: Boolean, default: false },
    utsav: { type: String, default: 'Nitya Seva', trim: true },
    craftOrigin: { type: String, default: 'Nathdwara Atelier', trim: true },
    material: { type: String, default: '', trim: true },
    sizes: { type: [String], default: ['Size 2-3', 'Size 4-5', 'Size 6-7'] },
    colors: { type: [String], default: [] },
    rating: { type: Number, default: 5.0 },
    reviews: { type: Number, default: 0 },
    image: { type: String, default: '/images/vaga-maroon.jpg' },
    gallery: { type: [String], default: [] },
    description: { type: String, required: true, trim: true },
    careNote: { type: String, default: 'Store wrapped in butter paper inside dry box.' }
  },
  { timestamps: true }
);

productSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    return ret;
  }
});

module.exports = mongoose.model('Product', productSchema);
