const kafka = require('../config/kafka');
const TOPICS = require('../config/topics');

const admin = kafka.admin();

const setupTopics = async () => {
  try {
    await admin.connect();
    console.log('[Kafka Admin] Connected');

    const existingTopics = await admin.listTopics();
    console.log('[Kafka Admin] Existing topics:', existingTopics);

    const topicsToCreate = Object.values(TOPICS)
      .filter((topic) => !existingTopics.includes(topic))
      .map((topic) => ({
        topic,
        numPartitions: 2,          // 2 partitions for each topic
        replicationFactor: 1,      // 1 replica (fine for local dev)
      }));

    if (topicsToCreate.length === 0) {
      console.log('[Kafka Admin] All topics already exist, skipping creation');
      return;
    }

    await admin.createTopics({ topics: topicsToCreate });
    console.log(
      '[Kafka Admin] Topics created:',
      topicsToCreate.map((t) => t.topic)
    );
  } catch (err) {
    console.error('[Kafka Admin] Error setting up topics:', err.message);
    throw err;
  } finally {
    await admin.disconnect();
    console.log('[Kafka Admin] Disconnected');
  }
};

module.exports = { setupTopics };

// Allow running directly: node src/admin/setupTopics.js
if (require.main === module) {
  setupTopics()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
