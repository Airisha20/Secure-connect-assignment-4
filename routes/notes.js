const express = require('express');
const mongoose = require('mongoose');
const { Note } = require('../models');
const bus = require('../events');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate); // every notes route is protected

const validId = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id) ? next() : res.status(400).json({ message: 'Invalid note id' });

router.post('/', async (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) return res.status(400).json({ message: 'title and content are required' });
  const note = await Note.create({ title, content, owner: req.user.id });
  bus.emit('note:created', note);
  res.status(201).json(note);
});

router.get('/', async (req, res) => {
  res.json(await Note.find({ owner: req.user.id }));
});

router.get('/:id', validId, async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, owner: req.user.id });
  note ? res.json(note) : res.status(404).json({ message: 'Note not found' });
});

router.put('/:id', validId, async (req, res) => {
  const { title, content } = req.body;
  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, owner: req.user.id },
    { title, content },
    { new: true, runValidators: true }
  );
  note ? res.json(note) : res.status(404).json({ message: 'Note not found' });
});

// Owner can delete own note; admin can delete any
router.delete('/:id', validId, async (req, res) => {
  const filter = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, owner: req.user.id };
  const note = await Note.findOneAndDelete(filter);
  note ? res.json({ message: 'Note deleted' }) : res.status(404).json({ message: 'Note not found' });
});

module.exports = router;
