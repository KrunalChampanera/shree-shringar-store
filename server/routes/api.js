const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const jwt = require('jsonwebtoken');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const Inquiry = require('../models/Inquiry');
const Settings = require('../models/Settings');
const User = require('../models/User');
const { adminProtect } = require('../middleware/auth');
const { DEFAULT_CATEGORIES, DEFAULT_PRODUCTS } = require('../data/initialCatalog');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, `shringar-${Date.now()}-${Math.round(Math.random() * 1e5)}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 }
});

// Health
router.get('/health', (_req, res) => {
  res.json({ ok: true, db: 'mongodb' });
});

// Upload Image (Admin Only)
router.post('/upload', adminProtect, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image file provided' });
  res.json({ url: `/uploads/${req.file.filename}` });
});

// Products CRUD
router.get('/products', async (_req, res, next) => {
  try {
    const items = await Product.find().sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    next(err);
  }
});

router.post('/products', adminProtect, async (req, res, next) => {
  try {
    const body = req.body;
    const created = await Product.create({
      ...body,
      sku: body.sku || `SS-${Math.floor(1000 + Math.random() * 8999)}`
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.put('/products/:id', adminProtect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: 'after',
      runValidators: true
    });
    if (!updated) return res.status(404).json({ error: 'Product not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/products/:id', adminProtect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid product ID' });
    }
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Product not found' });
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    next(err);
  }
});

// Categories CRUD
router.get('/categories', async (_req, res, next) => {
  try {
    const list = await Category.find().sort({ createdAt: 1 });
    res.json(list);
  } catch (err) {
    next(err);
  }
});

router.post('/categories', adminProtect, async (req, res, next) => {
  try {
    const { name, tagline, image } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Category name is required' });
    }
    const trimmed = name.trim();
    const existing = await Category.findOne({ name: trimmed });
    if (existing) {
      return res.status(409).json({ error: `Category "${trimmed}" already exists` });
    }
    const slug = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const created = await Category.create({ name: trimmed, slug, tagline, image, active: true });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.patch('/categories/:id', adminProtect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid category ID' });
    }
    const prev = await Category.findById(req.params.id);
    if (!prev) return res.status(404).json({ error: 'Category not found' });

    const updates = { ...req.body };
    if (updates.name && updates.name.trim()) {
      updates.name = updates.name.trim();
      updates.slug = updates.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    }

    const updated = await Category.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: 'after',
      runValidators: true
    });

    // Keep linked products synchronized if category was renamed
    if (updates.name && updates.name !== prev.name) {
      await Product.updateMany({ category: prev.name }, { $set: { category: updates.name } });
    }

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/categories/:id', adminProtect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid category ID' });
    }
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Category not found' });
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    next(err);
  }
});

// Orders (Admin read/update/delete; Storefront create)
router.get('/orders', adminProtect, async (_req, res, next) => {
  try {
    const list = await Order.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    next(err);
  }
});

router.post('/orders', async (req, res, next) => {
  try {
    const { customerName, phone, email, city, address, paymentMethod, notes, items, promoCode } =
      req.body;

    if (!items || !items.length) {
      return res.status(400).json({ error: 'Order must contain at least one item' });
    }

    // Extract userId from Bearer token if present (optional auth)
    let userId = null;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      try {
        const token = req.headers.authorization.split(' ')[1];
        const JWT_SECRET = process.env.JWT_SECRET || 'shree_shringar_jwt_secret_2026';
        const decoded = jwt.verify(token, JWT_SECRET);
        userId = decoded.id;
      } catch {
        // token invalid — still allow order but without user link
      }
    }

    const settings = (await Settings.findOne({ key: 'primary' })) || {
      freeShippingThreshold: 2499
    };

    const verifiedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const dbProd = await Product.findById(item.productId);
      if (!dbProd) {
        return res.status(404).json({ error: `Product not found: ${item.name}` });
      }
      if (dbProd.stock < item.qty) {
        return res.status(400).json({ error: `Insufficient stock for ${dbProd.name}` });
      }
      dbProd.stock = Math.max(0, dbProd.stock - item.qty);
      await dbProd.save();

      subtotal += dbProd.price * item.qty;
      verifiedItems.push({
        productId: dbProd._id,
        name: dbProd.name,
        size: item.size || 'Standard',
        qty: item.qty,
        price: dbProd.price,
        image: dbProd.image
      });
    }

    const isPromo = (promoCode || '').trim().toUpperCase() === 'SHRINGAR10';
    const discount = isPromo ? Math.round(subtotal * 0.1) : 0;
    const afterDiscount = Math.max(0, subtotal - discount);
    const shipping = afterDiscount >= settings.freeShippingThreshold ? 0 : 120;
    const total = afterDiscount + shipping;

    const orderNumber = `ORD-${Math.floor(10000 + Math.random() * 89999)}`;
    const created = await Order.create({
      orderNumber,
      userId,
      customerName,
      phone,
      email,
      city,
      address,
      paymentMethod,
      notes,
      promoCode,
      subtotal,
      discount,
      shipping,
      total,
      items: verifiedItems
    });

    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.patch('/orders/:orderId/status', adminProtect, async (req, res, next) => {
  try {
    const { status } = req.body;
    const query = mongoose.isValidObjectId(req.params.orderId)
      ? { $or: [{ orderNumber: req.params.orderId }, { _id: req.params.orderId }] }
      : { orderNumber: req.params.orderId };
    const updated = await Order.findOneAndUpdate(
      query,
      { status },
      { returnDocument: 'after', runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'Order not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/orders/:orderId', adminProtect, async (req, res, next) => {
  try {
    const query = mongoose.isValidObjectId(req.params.orderId)
      ? { $or: [{ orderNumber: req.params.orderId }, { _id: req.params.orderId }] }
      : { orderNumber: req.params.orderId };
    const deleted = await Order.findOneAndDelete(query);
    if (!deleted) return res.status(404).json({ error: 'Order not found' });
    res.json({ deleted: true, id: req.params.orderId });
  } catch (err) {
    next(err);
  }
});

// Inquiries (Admin read/update/delete; Storefront create)
router.get('/inquiries', adminProtect, async (_req, res, next) => {
  try {
    const list = await Inquiry.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    next(err);
  }
});

router.post('/inquiries', async (req, res, next) => {
  try {
    const inquiryNumber = `INQ-${Math.floor(1000 + Math.random() * 8999)}`;
    const created = await Inquiry.create({
      ...req.body,
      inquiryNumber,
      status: 'New'
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.patch('/inquiries/:inquiryId', adminProtect, async (req, res, next) => {
  try {
    const query = mongoose.isValidObjectId(req.params.inquiryId)
      ? { $or: [{ inquiryNumber: req.params.inquiryId }, { _id: req.params.inquiryId }] }
      : { inquiryNumber: req.params.inquiryId };
    const updated = await Inquiry.findOneAndUpdate(
      query,
      { status: req.body.status },
      { returnDocument: 'after', runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'Inquiry not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/inquiries/:inquiryId', adminProtect, async (req, res, next) => {
  try {
    const query = mongoose.isValidObjectId(req.params.inquiryId)
      ? { $or: [{ inquiryNumber: req.params.inquiryId }, { _id: req.params.inquiryId }] }
      : { inquiryNumber: req.params.inquiryId };
    const deleted = await Inquiry.findOneAndDelete(query);
    if (!deleted) return res.status(404).json({ error: 'Inquiry not found' });
    res.json({ deleted: true, id: req.params.inquiryId });
  } catch (err) {
    next(err);
  }
});

// Settings
router.get('/settings', async (_req, res, next) => {
  try {
    let doc = await Settings.findOne({ key: 'primary' });
    if (!doc) doc = await Settings.create({ key: 'primary', catalogSeeded: true });
    res.json(doc);
  } catch (err) {
    next(err);
  }
});

// Admin Users overview (registered customers + order counts/totals)
router.get('/users', adminProtect, async (_req, res, next) => {
  try {
    const [users, orders] = await Promise.all([
      User.find().sort({ createdAt: -1 }),
      Order.find().sort({ createdAt: -1 })
    ]);

    const statsByUser = new Map();
    for (const o of orders) {
      if (!o.userId) continue;
      const uid = String(o.userId);
      const entry = statsByUser.get(uid) || { ordersCount: 0, totalSpent: 0 };
      entry.ordersCount += 1;
      if (o.status !== 'Cancelled') {
        entry.totalSpent += o.total || 0;
      }
      statsByUser.set(uid, entry);
    }

    const enriched = users.map((u) => {
      const json = u.toJSON();
      const stats = statsByUser.get(json.id) || { ordersCount: 0, totalSpent: 0 };
      return {
        ...json,
        ordersCount: stats.ordersCount,
        totalSpent: stats.totalSpent
      };
    });

    res.json(enriched);
  } catch (err) {
    next(err);
  }
});

router.put('/settings', adminProtect, async (req, res, next) => {
  try {
    const updates = { ...req.body };
    delete updates._id;
    delete updates.key;
    delete updates.catalogSeeded;
    const doc = await Settings.findOneAndUpdate(
      { key: 'primary' },
      { $set: updates },
      { returnDocument: 'after', upsert: true }
    );
    res.json(doc);
  } catch (err) {
    next(err);
  }
});

// Explicit Admin helper: import starter catalog items only when requested
router.post('/catalog/seed-sample', adminProtect, async (_req, res, next) => {
  try {
    const catCount = await Category.countDocuments();
    if (catCount === 0) {
      await Category.insertMany(DEFAULT_CATEGORIES);
    }
    const prodCount = await Product.countDocuments();
    if (prodCount === 0) {
      await Product.insertMany(DEFAULT_PRODUCTS);
    }
    await Settings.findOneAndUpdate({ key: 'primary' }, { catalogSeeded: true }, { upsert: true });
    const products = await Product.find().sort({ createdAt: -1 });
    const categories = await Category.find().sort({ createdAt: 1 });
    res.json({ products, categories });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
