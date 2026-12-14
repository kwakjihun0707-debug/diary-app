const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const Diary = require('../models/Diary');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

let isConnected = false;
async function connectDB() {
  if (isConnected) return;
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI 환경변수가 설정되지 않았습니다.');
  }
  await mongoose.connect(process.env.MONGODB_URI);
  isConnected = true;
}

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(500).json({ message: 'DB 연결 실패', error: err.message });
  }
});

// 일기 전체 조회 (Read)
app.get('/api/diaries', async (req, res) => {
  try {
    const diaries = await Diary.find().sort({ createdAt: -1 });
    res.json(diaries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 일기 작성 (Create)
app.post('/api/diaries', async (req, res) => {
  try {
    const { title, content } = req.body;
    const newDiary = await Diary.create({ title, content });
    res.status(201).json(newDiary);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 일기 수정 (Update)
app.put('/api/diaries/:id', async (req, res) => {
  try {
    const { title, content } = req.body;
    const updated = await Diary.findByIdAndUpdate(
      req.params.id,
      { title, content },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: '일기를 찾을 수 없습니다.' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 일기 삭제 (Delete)
app.delete('/api/diaries/:id', async (req, res) => {
  try {
    const deleted = await Diary.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: '일기를 찾을 수 없습니다.' });
    res.json({ message: '삭제 완료', id: req.params.id });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

module.exports = app;
