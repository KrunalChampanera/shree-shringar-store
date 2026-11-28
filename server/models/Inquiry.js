const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema(
  {
    inquiryNumber: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    swaroopSize: { type: String, default: 'Size 4-5' },
    itemsRequested: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['New', 'Quoted', 'Completed'],
      default: 'New'
    }
  },
  { timestamps: true }
);

inquirySchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret.inquiryNumber;
    ret.mongoId = String(ret._id);
    ret.date = ret.createdAt ? new Date(ret.createdAt).toISOString().slice(0, 10) : '';
    return ret;
  }
});

module.exports = mongoose.model('Inquiry', inquirySchema);
