// server.js (or your router file)
const express = require('express');
const app = express();

app.use('/roorkee', (req, res) => {
  // preserve path and query
  const path = req.path === '/' ? '' : req.path;
  const qs = req.url.includes('?') ? req.url.substring(req.url.indexOf('?')) : '';
  const dest = `https://roorkee-subscription-landing-page.vercel.app${path}${qs}`;
  res.redirect(301, dest);
});

// other routes...
module.exports = app;
