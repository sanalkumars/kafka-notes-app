/**
 * kafka-service public API
 * Both notes-service and mail-service require() this package.
 *
 * Usage:
 *   const { connectProducer, publishMessage, createConsumer, TOPICS } = require('../kafka-service/src');
 */

const { connectProducer, disconnectProducer, publishMessage, publishBatch } = require('./producer');
const { createConsumer } = require('./consumer');
const { setupTopics } = require('./admin/setupTopics');
const TOPICS = require('./config/topics');

module.exports = {
  // Producer
  connectProducer,
  disconnectProducer,
  publishMessage,
  publishBatch,

  // Consumer
  createConsumer,

  // Admin
  setupTopics,

  // Constants
  TOPICS,
};
