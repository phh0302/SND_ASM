const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Tree = require('./models/Tree');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/TreeShop';

// ---------- View engine & middleware ----------
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

// ---------- Image upload (multer) ----------
const uploadDir = path.join(__dirname, 'public', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith('image/'))
});

// ---------- Helpers ----------
// Question 6: Tree Name and Description are required
function validateTree(body) {
  const errors = {};
  if (!body.treename || !body.treename.trim()) errors.treename = 'Tree Name is required';
  if (!body.description || !body.description.trim()) errors.description = 'Description is required';
  return errors;
}

function removeUpload(imagePath) {
  if (!imagePath || !imagePath.startsWith('/uploads/')) return;
  fs.unlink(path.join(__dirname, 'public', imagePath), () => {});
}

async function renderHome(res, { form = {}, errors = {}, editing = null, status = 200 } = {}) {
  // Question 4: show all trees in the database
  const trees = await Tree.find().sort({ _id: 1 }).lean();
  res.status(status).render('index', { title: 'Tree Shop', active: 'shop', trees, form, errors, editing });
}

// ---------- Routes ----------
// Home: form + list of all trees
app.get('/', async (req, res, next) => {
  try {
    let editing = null;
    let form = {};
    if (req.query.edit && mongoose.isValidObjectId(req.query.edit)) {
      editing = await Tree.findById(req.query.edit).lean();
      if (editing) form = editing;
    }
    await renderHome(res, { form, editing });
  } catch (err) {
    next(err);
  }
});

// Question 1: Add tree (name, description, image) into MongoDB
app.post('/add', upload.single('image'), async (req, res, next) => {
  try {
    const errors = validateTree(req.body);
    if (Object.keys(errors).length) {
      if (req.file) removeUpload('/uploads/' + req.file.filename);
      return renderHome(res, { form: req.body, errors, status: 400 });
    }
    await Tree.create({
      treename: req.body.treename.trim(),
      description: req.body.description.trim(),
      image: req.file ? '/uploads/' + req.file.filename : ''
    });
    res.redirect('/');
  } catch (err) {
    next(err);
  }
});

// Edit tree (pencil icon)
app.post('/edit/:id', upload.single('image'), async (req, res, next) => {
  try {
    const tree = mongoose.isValidObjectId(req.params.id) ? await Tree.findById(req.params.id) : null;
    if (!tree) return res.redirect('/');

    const errors = validateTree(req.body);
    if (Object.keys(errors).length) {
      if (req.file) removeUpload('/uploads/' + req.file.filename);
      const editing = tree.toObject();
      return renderHome(res, { form: { ...req.body, image: editing.image }, errors, editing, status: 400 });
    }

    tree.treename = req.body.treename.trim();
    tree.description = req.body.description.trim();
    if (req.file) {
      removeUpload(tree.image);
      tree.image = '/uploads/' + req.file.filename;
    }
    await tree.save();
    res.redirect('/');
  } catch (err) {
    next(err);
  }
});

// Delete tree (trash icon)
app.post('/delete/:id', async (req, res, next) => {
  try {
    if (mongoose.isValidObjectId(req.params.id)) {
      const tree = await Tree.findByIdAndDelete(req.params.id);
      if (tree) removeUpload(tree.image);
    }
    res.redirect('/');
  } catch (err) {
    next(err);
  }
});

// About me page
app.get('/about', (req, res) => {
  res.render('about', { title: 'About me', active: 'about' });
});

// 404
app.use((req, res) => res.status(404).render('about', { title: 'Not found', active: '', notFound: true }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Something went wrong: ' + err.message);
});

// ---------- Start ----------
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB:', MONGO_URI);
    app.listen(PORT, () => console.log(`Tree Shop running at http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Cannot connect to MongoDB:', err.message);
    process.exit(1);
  });
