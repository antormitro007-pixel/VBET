const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3010;

// Global error handlers to prevent server crash on unhandled rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('[UnhandledRejection]', reason?.message || reason);
});
process.on('uncaughtException', (err) => {
  console.error('[UncaughtException]', err.message);
});

// Serve static assets from mobile/ and desktop/ with proper MIME types
app.use('/mobile', express.static(path.join(__dirname, 'mobile'), { index: false, redirect: false }));
app.use('/desktop', express.static(path.join(__dirname, 'desktop'), { index: false, redirect: false }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Proxy all /api/* requests to the live PHP backend (https://panel.buybestbd.com)
app.use(async (req, res, next) => {
  const urlPath = req.originalUrl;
  if (urlPath.startsWith('/api/') || urlPath.includes('/api/')) {
    const targetUrl = `https://panel.buybestbd.com${urlPath}`;
    console.log(`[PROXY] Forwarding ${req.method} ${urlPath} -> ${targetUrl}`);
    
    try {
      // Gather request body stream (for POST, PUT, etc.)
      let body = undefined;
      if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
        body = await new Promise((resolve, reject) => {
          let buffers = [];
          req.on('data', chunk => buffers.push(chunk));
          req.on('end', () => resolve(Buffer.concat(buffers)));
          req.on('error', err => reject(err));
        });
      }

      // Copy headers and override Host
      const headers = { ...req.headers };
      headers['host'] = 'panel.buybestbd.com';
      delete headers['connection'];
      delete headers['content-length']; // let fetch compute correct length

      // Add 10s timeout so slow backend doesn't hang the server
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(targetUrl, {
        method: req.method,
        headers: headers,
        body: body,
        redirect: 'manual',
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      const responseData = await response.arrayBuffer();

      // Copy response headers
      response.headers.forEach((value, key) => {
        if (!['content-encoding', 'transfer-encoding', 'connection'].includes(key)) {
          res.setHeader(key, value);
        }
      });
      // Ensure CORS is allowed
      res.setHeader('Access-Control-Allow-Origin', '*');

      res.status(response.status).send(Buffer.from(responseData));
    } catch (error) {
      if (!res.headersSent) {
        console.error('[PROXY ERROR]', error.name === 'AbortError' ? 'Timeout' : error.message);
        res.status(502).json({ error: 'Proxy timeout or connection failed', data: {} });
      }
    }
    return;
  }
  next();
});


// Asset re-routing based on Referer (for subpages that resolve assets to the root due to <base href>)
app.use((req, res, next) => {
  const url = req.path;
  const isAsset = /^\/(js|css|images|fonts|assets)\//.test(url);
  if (isAsset) {
    const referer = req.headers.referer || '';
    let targetPath = null;
    
    if (referer.includes('/mobile/')) {
      targetPath = path.join(__dirname, 'mobile', url);
    } else if (referer.includes('/desktop/')) {
      targetPath = path.join(__dirname, 'desktop', url);
    } else {
      // Fallback: check desktop first, then mobile
      const desktopPath = path.join(__dirname, 'desktop', url);
      const mobilePath = path.join(__dirname, 'mobile', url);
      if (fs.existsSync(desktopPath) && fs.statSync(desktopPath).isFile()) {
        targetPath = desktopPath;
      } else if (fs.existsSync(mobilePath) && fs.statSync(mobilePath).isFile()) {
        targetPath = mobilePath;
      }
    }
    
    if (targetPath && fs.existsSync(targetPath) && fs.statSync(targetPath).isFile()) {
      return res.sendFile(targetPath);
    }
  }
  next();
});


// Trailing slash redirect and root redirect
app.use((req, res, next) => {
  if (req.originalUrl === '/' || req.originalUrl === '') {
    return res.redirect(302, '/mobile/');
  }
  if (req.originalUrl === '/desktop') {
    return res.redirect(302, '/desktop/');
  }
  if (req.originalUrl === '/mobile') {
    return res.redirect(302, '/mobile/');
  }
  next();
});

// Helper to dynamically read and inject the centralized header inside <mcd-header-inner>
function sendHtmlWithHeaderInjection(res, fullPath) {
  try {
    let htmlContent = fs.readFileSync(fullPath, 'utf8');
    const headerPath = path.join(__dirname, 'mobile', 'components', 'header.html');
    if (fs.existsSync(headerPath)) {
      const headerHtml = fs.readFileSync(headerPath, 'utf8');
      const regex = /(<mcd-header-inner[^>]*>)[\s\S]*?(<\/mcd-header-inner>)/i;
      if (regex.test(htmlContent)) {
        htmlContent = htmlContent.replace(regex, `$1\n${headerHtml}\n$2`);
      }
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(htmlContent);
  } catch (err) {
    console.error('[HEADER INJECTION ERROR]', err.message);
    res.sendFile(path.resolve(fullPath));
  }
}

// Clean URLs and static serving helper
function serveStaticOrRewrite(rootDir, fallbackIndexHtml) {
  return (req, res, next) => {
    // req.path is the path relative to the mount point (without query parameters)
    let requestPath = decodeURIComponent(req.path);
    
    // Check if the requested file exists in the directory
    let fullPath = path.join(rootDir, requestPath);
    
    // Check if file exists directly
    if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
      if (fullPath.endsWith('.html')) {
        return sendHtmlWithHeaderInjection(res, fullPath);
      }
      return res.sendFile(path.resolve(fullPath));
    }
    
    // Clean URLs support: check with .html extension
    if (fs.existsSync(fullPath + '.html') && fs.statSync(fullPath + '.html').isFile()) {
      return sendHtmlWithHeaderInjection(res, fullPath + '.html');
    }
    
    // Clean URLs support: check if it's a directory containing index.html
    if (fs.existsSync(path.join(fullPath, 'index.html')) && fs.statSync(path.join(fullPath, 'index.html')).isFile()) {
      return sendHtmlWithHeaderInjection(res, path.join(fullPath, 'index.html'));
    }
    
    // Fallback to SPA route index.html
    if (fallbackIndexHtml.endsWith('.html')) {
      return sendHtmlWithHeaderInjection(res, fallbackIndexHtml);
    }
    res.sendFile(path.resolve(fallbackIndexHtml));
  };
}

// Serve /desktop/*
app.use('/desktop', serveStaticOrRewrite(
  path.join(__dirname, 'desktop'),
  path.join(__dirname, 'desktop', 'index.html')
));

// Serve /mobile/*
app.use('/mobile', serveStaticOrRewrite(
  path.join(__dirname, 'mobile'),
  path.join(__dirname, 'mobile', 'index.html')
));

// Start server if not running on Vercel
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`\n🚀 MCW Casino Games Preview Server running at:`);
    console.log(`👉 http://localhost:${PORT}/\n`);
  });
}

module.exports = app;
