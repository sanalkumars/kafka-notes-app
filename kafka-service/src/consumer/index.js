const kafka = require('../config/kafka');

/**
 * Create and start a Kafka consumer for a given group.
 *
 * @param {object} options
 * @param {string}   options.groupId    - consumer group ID (unique per service)
 * @param {string[]} options.topics     - list of topic names to subscribe to
 * @param {function} options.onMessage  - async handler: ({ topic, message, parsedValue }) => void
 * @param {boolean}  [options.fromBeginning=false] - replay from offset 0 on first run
 *
 * @returns {{ consumer, disconnect }}
 */
const createConsumer = async ({ groupId, topics, onMessage, fromBeginning = false }) => {
  const consumer = kafka.consumer({
    groupId,
    sessionTimeout: 30000,
    heartbeatInterval: 3000,
  });

  await consumer.connect();
  console.log(`[Kafka Consumer] Connected — group: "${groupId}"`);

  for (const topic of topics) {
    await consumer.subscribe({ topic, fromBeginning });
    console.log(`[Kafka Consumer] Subscribed to "${topic}"`);
  }

  await consumer.run({
    eachMessage: async ({ topic, partition, message }) => {
      try {
        const rawValue = message.value?.toString();
        const parsedValue = rawValue ? JSON.parse(rawValue) : null;

        console.log(
          `[Kafka Consumer] Received — topic: "${topic}", partition: ${partition}, offset: ${message.offset}`
        );

        await onMessage({ topic, partition, message, parsedValue });
      } catch (err) {
        console.error(
          `[Kafka Consumer] Error processing message on "${topic}":`,
          err.message
        );
        // In production: push to a dead-letter queue here
      }
    },
  });

  const disconnect = async () => {
    await consumer.disconnect();
    console.log(`[Kafka Consumer] Disconnected — group: "${groupId}"`);
  };

  return { consumer, disconnect };
};

module.exports = { createConsumer };
