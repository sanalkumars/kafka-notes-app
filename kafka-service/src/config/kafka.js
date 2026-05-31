const { Kafka, logLevel } = require('kafkajs');
require('dotenv').config();

const kafka = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID || 'notes-app',
  brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
  logLevel: logLevel.WARN, // change to INFO for verbose logs
  retry: {
    initialRetryTime: 300,
    retries: 10,
  },
});

module.exports = kafka;
