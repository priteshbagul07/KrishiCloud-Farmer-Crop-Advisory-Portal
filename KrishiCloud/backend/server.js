// Name: Pritesh Bagul (123B1D038)
// KrishiCloud — Main Express Server
// Deployed on: AWS EC2 | DB: AWS RDS MySQL | Storage: AWS S3 | Alerts: AWS SNS

require('dotenv').config();
const express      = require('express');
const cors         = require('cors');
const helmet       = require('helmet');
const morgan       = require('morgan');
const rateLimit    = require('express-rate-limit');

const { connectDB } = require('./config/db');
const authRoutes    = require('./routes/auth');
const issueRoutes   = require('./routes/issues');
const advisoryRoutes = require('./routes/advisory');
const adminRoutes   = require('./routes/admin');
const cropRoutes    = require('./routes/crops');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Security ─────────────────────────────────────────────────────────
app.use(helmet());

// ── CORS — allow React frontend (EC2 IP or domain) ───────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true,
}));

// ── Rate limiting (protect from abuse) ───────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { message: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

// ── Body parsing ──────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined'));

// ── Health check (AWS ALB / EC2 health probe) ─────────────────────────
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'KrishiCloud API',
    region: process.env.AWS_REGION || 'ap-south-1',
    timestamp: new Date().toISOString(),
  });
});

// ── Routes ────────────────────────────────────────────────────────────
app.use('/api/auth',     authRoutes);
app.use('/api/issues',   issueRoutes);
app.use('/api/advisory', advisoryRoutes);
app.use('/api/admin',    adminRoutes);
app.use('/api/crops',    cropRoutes);

// ── 404 ───────────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));

// ── Global error handler ──────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.stack);
  res.status(500).json({
    message: process.env.NODE_ENV === 'production' ? 'Internal server error.' : err.message,
  });
});

// ── Start ─────────────────────────────────────────────────────────────
const start = async () => {
  await connectDB();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ KrishiCloud API running on port ${PORT} [${process.env.NODE_ENV}]`);
    console.log(`   DB Host: ${process.env.DB_HOST}`);
    console.log(`   S3 Bucket: ${process.env.S3_BUCKET_NAME}`);
    console.log(`   AWS Region: ${process.env.AWS_REGION}`);
  });
};

start();
