let app;
let initError;

try {
  const mod = await import('../server/index.js');
  app = mod.default;
} catch (err) {
  initError = err.message;
  console.error('Failed to import server:', err);
}

export default function handler(req, res) {
  if (!app) {
    return res.status(500).json({ success: false, message: 'Server failed to initialize', error: initError });
  }
  return app(req, res);
}

export const config = {
  api: {
    bodyParser: false,
  },
};
