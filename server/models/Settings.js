const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'primary', unique: true },
    storeName: { type: String, default: 'Shree Shringar' },
    storeSubtitle: { type: String, default: 'Vraj Kala & Thakorji Shringar Atelier' },
    announcementText: {
      type: String,
      default:
        'Free Insured Delivery Across India above ₹2,499 • Custom Swaroop Sizing (0–12) • Code SHRINGAR10 for 10% Off'
    },
    freeShippingThreshold: { type: Number, default: 2499 },
    whatsappNumber: { type: String, default: '+91 98250 11223' },
    supportEmail: { type: String, default: 'seva@shreeshringar.in' },
    atelierCity: { type: String, default: 'Nathdwara & Ahmedabad' },
    catalogSeeded: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
