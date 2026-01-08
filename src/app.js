const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const session = require('express-session');
const path = require('path');
const config = require('./config');

// Import routes
const authRoutes = require('./routes/auth');
const webhookRoutes = require('./routes/webhook');
const apiRoutes = require('./routes/api');
const dashboardRoutes = require('./routes/dashboard');

const app = express();

// ===================
// Middleware
// ===================

// Security headers
app.use(helmet({
    contentSecurityPolicy: false, // Disable for dashboard
}));

// CORS
app.use(cors());

// Logging
app.use(morgan(config.nodeEnv === 'development' ? 'dev' : 'combined'));

// Body parsing - raw for webhook signature verification
app.use('/webhook', express.raw({ type: 'application/json' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session
app.use(session({
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: config.nodeEnv === 'production',
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
}));

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));

// Static files
app.use(express.static(path.join(__dirname, '../public')));

// ===================
// Routes
// ===================

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Auth routes (Instagram OAuth)
app.use('/auth', authRoutes);

// Webhook routes (receive from Meta)
app.use('/webhook', webhookRoutes);

// API routes (send messages, manage settings)
app.use('/api/v1', apiRoutes);

// Dashboard routes
app.use('/', dashboardRoutes);

// ===================
// Error handling
// ===================

// 404
app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
        error: config.nodeEnv === 'development' ? err.message : 'Internal server error',
    });
});

// ===================
// Start server
// ===================

app.listen(config.port, () => {
    console.log(`
🔗 MsgBridge is running!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📍 Local:    http://localhost:${config.port}
📍 Base URL: ${config.baseUrl}
🌍 Environment: ${config.nodeEnv}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
});

module.exports = app;
