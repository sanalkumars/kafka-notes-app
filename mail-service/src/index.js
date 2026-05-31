require('dotenv').config();
const { createConsumer, TOPICS } = require('../../kafka-service/src');
const { handleNoteEvent } = require('./consumers/noteConsumer');

const start = async () => {
  try {
    console.log('[Mail Service] Starting...');

    const { disconnect } = await createConsumer({
      groupId: process.env.KAFKA_GROUP_ID || 'mail-service-group',
      topics: [TOPICS.NOTE_CREATED, TOPICS.NOTE_UPDATED, TOPICS.NOTE_DELETED],
      onMessage: handleNoteEvent,
      fromBeginning: false, // set true to reprocess historical messages
    });

    console.log('[Mail Service] Listening for note events...');

    // ── Graceful shutdown ─────────────────────────
    const shutdown = async (signal) => {
      console.log(`\n[Mail Service] ${signal} received — shutting down...`);
      await disconnect();
      process.exit(0);
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('[Mail Service] Startup failed:', err.message);
    process.exit(1);
  }
};

start();
