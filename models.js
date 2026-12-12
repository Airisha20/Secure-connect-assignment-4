const mongoose = require('mongoose');

const User = mongoose.model('User', new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role:     { type: String, enum: ['user', 'admin'], default: 'user' },
}, { timestamps: true }));

const Note = mongoose.model('Note', new mongoose.Schema({
  title:   { type: String, required: true, trim: true },
  content: { type: String, required: true },
  owner:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true }));

module.exports = { User, Note };
