require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const connectDB = require('./config/db');
const apiRoutes = require('./routes/api');
const authRoutes = require('./routes/auth');
const adminAuthRoutes = require('./routes/adminAuth');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Settings = require('./models/Settings');
const { DEFAULT_CATEGORIES, DEFAULT_PRODUCTS } = require('./data/initialCatalog');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/shree_shringar';

app.disable('etag');
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  if (req.method !== 'GET') {
    console.log(`[API] ${req.method} ${req.originalUrl}`);
  }
  next();
});
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api', apiRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminAuthRoutes);

// Silence Chrome DevTools automatic /.well-known probe cleanly
app.get('/.well-known/appspecific/com.chrome.devtools.json', (_req, res) => {
  res.status(204).end();
});

const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api') && !req.path.startsWith('/uploads')) {
      return res.sendFile(path.join(distDir, 'index.html'));
    }
    return next();
  });
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

async function bootstrapCatalogOnce() {
  let settings = await Settings.findOne({ key: 'primary' });
  if (!settings) {
    settings = await Settings.create({ key: 'primary', catalogSeeded: false });
  }

  // Only seed starter categories & products once on first-ever DB initialization
  // so any deleted products or categories stay deleted across refreshes and restarts.
  if (!settings.catalogSeeded) {
    const catCount = await Category.countDocuments();
    if (catCount === 0) {
      await Category.insertMany(DEFAULT_CATEGORIES);
    }
    const prodCount = await Product.countDocuments();
    if (prodCount === 0) {
      await Product.insertMany(DEFAULT_PRODUCTS);
    }
    settings.catalogSeeded = true;
    await settings.save();
  }
}

connectDB(MONGODB_URI)
  .then(async () => {
    await bootstrapCatalogOnce();
    app.listen(PORT, () => {
      console.log(`Shree Shringar API running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err);
    process.exit(1);
  });
