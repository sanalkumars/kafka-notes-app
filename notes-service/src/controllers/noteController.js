const Note = require('../models/Note');
const { publishMessage, TOPICS } = require('../../../kafka-service/src');

// ──────────────────────────────────────────────
// POST /api/notes
// ──────────────────────────────────────────────
const createNote = async (req, res) => {
  try {
    const { title, description, writerName, receiverMailId } = req.body;

    const note = await Note.create({ title, description, writerName, receiverMailId });

    // Publish note.created event to Kafka
    await publishMessage(
      TOPICS.NOTE_CREATED,
      {
        event: 'note.created',
        noteId: note._id.toString(),
        title: note.title,
        description: note.description,
        writerName: note.writerName,
        receiverMailId: note.receiverMailId,
      },
      note._id.toString() // use noteId as partition key for ordering
    );

    res.status(201).json({
      success: true,
      message: 'Note created and event published',
      data: note,
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: errors.join(', ') });
    }
    console.error('[Notes Controller] createNote error:', err.message);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// ──────────────────────────────────────────────
// GET /api/notes
// ──────────────────────────────────────────────
const getAllNotes = async (req, res) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: notes.length, data: notes });
  } catch (err) {
    console.error('[Notes Controller] getAllNotes error:', err.message);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// ──────────────────────────────────────────────
// GET /api/notes/:id
// ──────────────────────────────────────────────
const getNoteById = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }
    res.status(200).json({ success: true, data: note });
  } catch (err) {
    console.error('[Notes Controller] getNoteById error:', err.message);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// ──────────────────────────────────────────────
// PUT /api/notes/:id
// ──────────────────────────────────────────────
const updateNote = async (req, res) => {
  try {
    const note = await Note.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    // Publish note.updated event
    await publishMessage(
      TOPICS.NOTE_UPDATED,
      {
        event: 'note.updated',
        noteId: note._id.toString(),
        title: note.title,
        description: note.description,
        writerName: note.writerName,
        receiverMailId: note.receiverMailId,
      },
      note._id.toString()
    );

    res.status(200).json({ success: true, message: 'Note updated', data: note });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: errors.join(', ') });
    }
    console.error('[Notes Controller] updateNote error:', err.message);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// ──────────────────────────────────────────────
// DELETE /api/notes/:id
// ──────────────────────────────────────────────
const deleteNote = async (req, res) => {
  try {
    const note = await Note.findByIdAndDelete(req.params.id);

    if (!note) {
      return res.status(404).json({ success: false, message: 'Note not found' });
    }

    // Publish note.deleted event
    await publishMessage(
      TOPICS.NOTE_DELETED,
      {
        event: 'note.deleted',
        noteId: note._id.toString(),
        receiverMailId: note.receiverMailId,
        writerName: note.writerName,
        title: note.title,
      },
      note._id.toString()
    );

    res.status(200).json({ success: true, message: 'Note deleted' });
  } catch (err) {
    console.error('[Notes Controller] deleteNote error:', err.message);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

module.exports = { createNote, getAllNotes, getNoteById, updateNote, deleteNote };
