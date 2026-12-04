// Root entry point for Hostinger Node.js Application Selector
// Hostinger hPanel looks for 'server.js' in the application root directory.

process.on('uncaughtException', (err) => {
  console.error('Root uncaught exception:', err.stack || err);
});
process.on('unhandledRejection', (reason) => {
  console.error('Root unhandled rejection:', reason);
});

const path = require('path');
const fs = require('fs');

// Attempt to load main application
try {
  module.exports = require('./server/server.js');
} catch (loadErr) {
  console.error('⚠️ Failed to load ./server/server.js:', loadErr);

  // Fallback server so Hostinger LiteSpeed never throws 503 Service Unavailable
  const express = require('express');
  const app = express();
  app.use(express.json());

  // API error handler so client fetch() never crashes on JSON parsing
  app.use('/api', (req, res) => {
    res.status(500).json({
      success: false,
      message: 'Backend server initialization notice: ' + loadErr.message,
      error: loadErr.message
    });
  });

  const distPath = path.join(__dirname, 'dist');
  if (fs.existsSync(path.join(distPath, 'index.html'))) {
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    app.get('*', (req, res) => {
      res.status(200).send(`
        <!DOCTYPE html>
        <html>
        <head><title>Dabba Roti Server</title></head>
        <body style="font-family:sans-serif;text-align:center;padding:50px;">
          <h1>🍲 Dabba Roti Server Starting</h1>
          <p>The application is initializing. Please refresh in a moment.</p>
        </body>
        </html>
      `);
    });
  }

  const PORT = process.env.PORT || 5001;
  app.listen(PORT, () => {
    console.log(`Fallback server running on port ${PORT}`);
  });

  module.exports = app;
}
