const File = require('../models/FileModel');
const Folder = require('../models/FolderModel');

const uploadFile = async (req, res) => {
  const {
    fileHash,
    ipfsHash,
    fileName,
    folderName,
    folderId,
    fileType,
    fileSize,
    blockchainTxHash,
  } = req.body;

  if (!fileHash || !ipfsHash || !fileName || !folderName) {
    return res.status(400).json({
      message: 'fileHash, ipfsHash, fileName, and folderName are required.',
    });
  }

  try {
    let folder = null;

    if (folderId) {
      folder = await Folder.findOne({ _id: folderId, owner: req.user._id });
      if (!folder) {
        return res.status(400).json({ message: 'Invalid folder selected.' });
      }
    } else if (folderName) {
      folder = await Folder.findOne({ name: folderName, owner: req.user._id });
      if (!folder) {
        folder = await Folder.create({ name: folderName, owner: req.user._id });
      }
    }

    const fileRecord = await File.create({
      fileHash,
      ipfsHash,
      fileName,
      folderName,
      owner: req.user._id,
      fileType: fileType || null,
      fileSize: fileSize || 0,
      blockchainTxHash: blockchainTxHash || null,
      folder: folder ? folder._id : null,
    });

    res.status(201).json({
      message: 'File metadata stored successfully.',
      file: {
        ...fileRecord.toObject(),
        _id: fileRecord._id.toString(),
        owner: fileRecord.owner.toString(),
        folder: fileRecord.folder ? fileRecord.folder.toString() : null,
      },
    });
  } catch (error) {
    console.error('File upload metadata error:', error);
    res.status(500).json({ message: 'Failed to store file metadata.' });
  }
};

const getFiles = async (req, res) => {
  try {
    const files = await File.find({ owner: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    const serialized = files.map((file) => ({
      ...file,
      _id: file._id.toString(),
      owner: file.owner.toString(),
      folder: file.folder ? file.folder.toString() : null,
    }));

    res.status(200).json({ files: serialized });
  } catch (error) {
    console.error('Fetch files error:', error);
    res.status(500).json({ message: 'Failed to retrieve files.' });
  }
};

const getFolders = async (req, res) => {
  try {
    const folders = await Folder.find({ owner: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    const serialized = folders.map((folder) => ({
      ...folder,
      _id: folder._id.toString(),
      owner: folder.owner.toString(),
    }));

    res.status(200).json({ folders: serialized });
  } catch (error) {
    console.error('Fetch folders error:', error);
    res.status(500).json({ message: 'Failed to retrieve folders.' });
  }
};

const createFolder = async (req, res) => {
  const { name } = req.body;

  if (!name?.trim()) {
    return res.status(400).json({ message: 'Folder name is required.' });
  }

  try {
    const normalizedName = name.trim();

    const existing = await Folder.findOne({ owner: req.user._id, name: normalizedName });
    if (existing) {
      return res.status(409).json({ message: 'Folder with this name already exists.' });
    }

    const folder = await Folder.create({
      name: normalizedName,
      owner: req.user._id,
    });

    res.status(201).json({
      folder: {
        ...folder.toObject(),
        _id: folder._id.toString(),
        owner: folder.owner.toString(),
      },
    });
  } catch (error) {
    console.error('Create folder error:', error);
    res.status(500).json({ message: 'Failed to create folder.' });
  }
};

module.exports = { uploadFile, getFiles, getFolders, createFolder };

