const kafka = require('../config/kafka');

let producer = null;
let isConnected = false;

/**
 * Connect the producer. Call once at app startup.
 */
const connectProducer = async () => {
  if (isConnected) return;
  producer = kafka.producer({
    allowAutoTopicCreation: false,  // topics must be created via admin
    idempotent: true,               // exactly-once delivery guarantee
  });
  await producer.connect();
  isConnected = true;
  console.log('[Kafka Producer] Connected');
};

/**
 * Disconnect the producer. Call on graceful shutdown.
 */
const disconnectProducer = async () => {
  if (!isConnected) return;
  await producer.disconnect();
  isConnected = false;
  console.log('[Kafka Producer] Disconnected');
};

/**
 * Publish a single message to a Kafka topic.
 *
 * @param {string} topic  - topic name (use TOPICS constants)
 * @param {object} payload - plain JS object; will be JSON-serialised
 * @param {string} [key]   - optional partition key (e.g. noteId)
 */
const publishMessage = async (topic, payload, key = null) => {
  if (!isConnected) {
    throw new Error('[Kafka Producer] Not connected. Call connectProducer() first.');
  }

  const message = {
    value: JSON.stringify({
      ...payload,
      timestamp: new Date().toISOString(),
    }),
  };

  if (key) {
    message.key = String(key); // keys must be strings
  }

  await producer.send({ topic, messages: [message] });
  console.log(`[Kafka Producer] Published to "${topic}":`, payload);
};

/**
 * Publish multiple messages to a topic in one batch.
 *
 * @param {string} topic
 * @param {Array<{ payload: object, key?: string }>} items
 */
const publishBatch = async (topic, items) => {
  if (!isConnected) {
    throw new Error('[Kafka Producer] Not connected.');
  }

  const messages = items.map(({ payload, key }) => ({
    key: key ? String(key) : null,
    value: JSON.stringify({ ...payload, timestamp: new Date().toISOString() }),
  }));

  await producer.send({ topic, messages });
  console.log(`[Kafka Producer] Batch of ${messages.length} published to "${topic}"`);
};

module.exports = {
  connectProducer,
  disconnectProducer,
  publishMessage,
  publishBatch,
};
