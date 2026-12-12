const mongoose = require('mongoose');

// Database: TreeShop  |  Collection: TreeCollection
const treeSchema = new mongoose.Schema(
  {
    treename: { type: String, required: [true, 'Tree Name is required'], trim: true },
    description: { type: String, required: [true, 'Description is required'], trim: true },
    image: { type: String, default: '' }
  },
  { versionKey: false }
);

// 3rd argument forces the exact collection name "TreeCollection"
module.exports = mongoose.model('Tree', treeSchema, 'TreeCollection');
