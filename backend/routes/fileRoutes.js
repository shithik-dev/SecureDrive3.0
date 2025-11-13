const express = require('express');
const { uploadFile, getFiles, getFolders, createFolder } = require('../controllers/fileController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', getFiles);
router.get('/folders', getFolders);
router.post('/folders', createFolder);
router.post('/upload', uploadFile);

module.exports = router;

