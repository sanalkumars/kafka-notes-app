# Kafka Notes App

A Node.js microservices demo with three services connected via Apache Kafka.

```
notes-service   →  Kafka (note.created / note.updated / note.deleted)  →  mail-service
```

---

## Project Structure

```
kafka-notes-app/
├── docker-compose.yml          # Kafka + Zookeeper + MongoDB
├── kafka-service/              # Shared Kafka producer, consumer, admin, topic constants
│   └── src/
│       ├── index.js            # Public API (exports everything)
│       ├── config/
│       │   ├── kafka.js        # KafkaJS client instance
│       │   └── topics.js       # Topic name constants
│       ├── admin/
│       │   └── setupTopics.js  # Creates topics on startup
│       ├── producer/
│       │   └── index.js        # connectProducer / publishMessage / publishBatch
│       └── consumer/
│           └── index.js        # createConsumer factory
│
├── notes-service/              # Express REST API + MongoDB + Kafka producer
│   └── src/
│       ├── index.js            # Entrypoint: DB + Kafka + HTTP server
│       ├── config/db.js
│       ├── models/Note.js
│       ├── controllers/noteController.js
│       └── routes/noteRoutes.js
│
└── mail-service/               # Kafka consumer + Nodemailer
    └── src/
        ├── index.js            # Entrypoint: starts consumer
        ├── config/mailer.js    # Nodemailer transporter (Ethereal in dev)
        ├── consumers/
        │   └── noteConsumer.js # Event handler → email dispatch
        └── templates/
            └── emailTemplates.js
```

---

## Prerequisites

- Node.js 18+
- Docker + Docker Compose

---

## Setup & Run

### 1. Start Kafka + MongoDB

```bash
docker compose up -d
```

### 2. Install dependencies for each service

```bash
cd kafka-service  && npm install && cd ..
cd notes-service  && npm install && cd ..
cd mail-service   && npm install && cd ..
```

### 3. Start the services (three separate terminals)

**Terminal 1 — Notes service**
```bash
cd notes-service
npm run dev
```

**Terminal 2 — Mail service**
```bash
cd mail-service
npm run dev
```

> Kafka topics are created automatically when notes-service starts.

---

## API Reference

Base URL: `http://localhost:3001`

| Method | Endpoint         | Description       |
|--------|-----------------|-------------------|
| GET    | /api/notes      | Get all notes     |
| POST   | /api/notes      | Create a note     |
| GET    | /api/notes/:id  | Get note by ID    |
| PUT    | /api/notes/:id  | Update a note     |
| DELETE | /api/notes/:id  | Delete a note     |

### Create a note (POST /api/notes)

```json
{
  "title": "Meeting Summary",
  "description": "Discussed Q3 roadmap and assigned owners.",
  "writerName": "Alice",
  "receiverMailId": "bob@example.com"
}
```

---

## How Kafka flows here

1. `notes-service` **publishes** a message to `note.created` when a note is saved.
2. Kafka stores the message in the topic (persisted to disk, offset-tracked).
3. `mail-service` **consumes** the message (part of `mail-service-group`).
4. The consumer calls the email handler → Nodemailer sends the email.
5. In dev, a **preview URL** is logged — open it in the browser to see the email.

---

## Dev Email Preview (Ethereal)

In dev mode (no `SMTP_HOST` set), Nodemailer auto-creates a free Ethereal test account.
After each email send, the console logs a preview URL like:

```
[Mail Service] 👉 Preview URL: https://ethereal.email/message/...
```

Open that URL to see the full rendered email.

---

## Kafka Topics

| Topic          | Published by    | Consumed by   |
|----------------|----------------|---------------|
| note.created   | notes-service   | mail-service  |
| note.updated   | notes-service   | mail-service  |
| note.deleted   | notes-service   | mail-service  |

Each topic has **2 partitions**. The `noteId` is used as the partition key so all events for the same note land on the same partition (preserving order).
