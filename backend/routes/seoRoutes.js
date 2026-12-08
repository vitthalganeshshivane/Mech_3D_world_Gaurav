const express = require('express');
const Product = require('../models/Product');
const Category = require('../models/Category');

const router = express.Router();

router.get('/sitemap.xml', async (req, res, next) => {
  try {
    const baseUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const [products, categories] = await Promise.all([
      Product.find({ status: 'published', isDeleted: false }).select('slug updatedAt').lean(),
      Category.find({ isActive: true, isArchived: false }).select('slug updatedAt').lean(),
    ]);

    const staticPaths = ['/', '/about', '/products', '/services', '/custom-printing', '/contact'];
    const urls = [
      ...staticPaths.map((p) => `<url><loc>${baseUrl}${p}</loc></url>`),
      ...categories.map(
        (c) =>
          `<url><loc>${baseUrl}/categories/${c.slug}</loc><lastmod>${new Date(c.updatedAt).toISOString()}</lastmod></url>`
      ),
      ...products.map(
        (p) =>
          `<url><loc>${baseUrl}/products/${p.slug}</loc><lastmod>${new Date(p.updatedAt).toISOString()}</lastmod></url>`
      ),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join(
      '\n'
    )}\n</urlset>`;

    res.header('Content-Type', 'application/xml');
    res.send(xml);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
