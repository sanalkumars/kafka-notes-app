require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const { connectProducer, disconnectProducer, setupTopics } = require('../../kafka-service/src');
const noteRoutes = require('./routes/noteRoutes');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

// ── Health check ─────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'notes-service', timestamp: new Date().toISOString() });
});

// ── Routes ────────────────────────────────────
app.use('/api/notes', noteRoutes);

// ── Unhandled routes ──────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ── Startup ───────────────────────────────────
const start = async () => {
  try {
    // 1. Connect to MongoDB
    await connectDB();

    // 2. Ensure Kafka topics exist
    await setupTopics();

    // 3. Connect Kafka producer
    await connectProducer();

    // 4. Start HTTP server
    app.listen(PORT, () => {
      console.log(`[Notes Service] Running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[Notes Service] Startup failed:', err.message);
    process.exit(1);
  }
};

// ── Graceful shutdown ─────────────────────────
const shutdown = async (signal) => {
  console.log(`\n[Notes Service] ${signal} received — shutting down...`);
  await disconnectProducer();
  process.exit(0);
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start();
