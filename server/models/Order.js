const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: { type: String, required: true },
    size: { type: String, default: 'Standard' },
    qty: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, default: '' }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    customerName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: '', trim: true },
    city: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    paymentMethod: { type: String, default: 'UPI / Pre-Paid' },
    status: {
      type: String,
      enum: ['Pending', 'Crafting', 'Packed', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Pending'
    },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    shipping: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    promoCode: { type: String, default: '' },
    notes: { type: String, default: '' },
    items: { type: [orderItemSchema], required: true }
  },
  { timestamps: true }
);

orderSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret.orderNumber;
    ret.mongoId = String(ret._id);
    ret.date = ret.createdAt ? new Date(ret.createdAt).toISOString().slice(0, 10) : '';
    return ret;
  }
});

module.exports = mongoose.model('Order', orderSchema);
