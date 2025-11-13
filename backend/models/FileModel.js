const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema(
  {
    fileHash: {
      type: String,
      required: true,
      trim: true,
    },
    ipfsHash: {
      type: String,
      required: true,
      trim: true,
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    folderName: {
      type: String,
      required: true,
      trim: true,
    },
    folder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Folder',
      default: null,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    fileType: {
      type: String,
      default: null,
    },
    fileSize: {
      type: Number,
      default: 0,
    },
    blockchainTxHash: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

const File = mongoose.model('File', fileSchema);

module.exports = File;

