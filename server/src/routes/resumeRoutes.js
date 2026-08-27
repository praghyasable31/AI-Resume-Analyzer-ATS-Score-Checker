const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

/**
 * Extract plain text from PDF buffer using PDF.js (pdfjs-dist)
 * @param {Buffer} buffer 
 * @returns {Promise<string>}
 */
async function extractTextWithPdfJs(buffer) {
  const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const data = new Uint8Array(buffer);
  const loadingTask = pdfjsLib.getDocument({ data });
  const pdfDocument = await loadingTask.promise;

  let fullText = '';
  for (let pageNum = 1; pageNum <= pdfDocument.numPages; pageNum++) {
    const page = await pdfDocument.getPage(pageNum);
    const textContent = await page.getTextContent();
    const pageText = textContent.items
      .map(item => item.str)
      .join(' ');
    fullText += pageText + '\n';
  }

  return fullText.trim();
}

// Ensure local uploads directory exists
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `resume-${uniqueSuffix}${ext}`);
  }
});

// File Filter for PDF only
const fileFilter = (req, file, cb) => {
  const isPdfMime = file.mimetype === 'application/pdf';
  const isPdfExt = path.extname(file.originalname).toLowerCase() === '.pdf';

  if (isPdfMime || isPdfExt) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files (.pdf) are allowed!'), false);
  }
};

// Multer Instance with 5 MB File Size Limit
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB limit
  fileFilter: fileFilter
});

// POST /api/resume/upload
router.post('/upload', (req, res) => {
  upload.single('resume')(req, res, async (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: 'File size exceeds the maximum 5 MB limit.'
        });
      }
      return res.status(400).json({
        success: false,
        message: `Upload error: ${err.message}`
      });
    } else if (err) {
      return res.status(400).json({
        success: false,
        message: err.message
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No PDF file selected or provided.'
      });
    }

    try {
      // Read saved PDF file buffer for PDF.js text extraction
      const dataBuffer = fs.readFileSync(req.file.path);
      const extractedText = await extractTextWithPdfJs(dataBuffer);

      const textLength = extractedText.length;
      const previewLength = 300;
      const extractedTextPreview = textLength > previewLength
        ? extractedText.substring(0, previewLength).trim() + '...'
        : extractedText;

      let message = 'Resume uploaded and text extracted successfully!';
      if (textLength === 0) {
        message = 'Resume uploaded successfully, but no readable text could be extracted (file may be scanned/image-only).';
      }

      return res.status(200).json({
        success: true,
        message: message,
        originalFileName: req.file.originalname,
        filename: req.file.filename,
        size: req.file.size,
        extractedText: extractedText,
        extractedTextLength: textLength,
        extractedTextPreview: extractedTextPreview
      });
    } catch (parseError) {
      console.error('PDF.js text extraction error:', parseError);
      return res.status(200).json({
        success: true,
        message: 'Resume uploaded successfully, but PDF text parsing encountered an issue.',
        originalFileName: req.file.originalname,
        filename: req.file.filename,
        size: req.file.size,
        extractedText: '',
        extractedTextLength: 0,
        extractedTextPreview: ''
      });
    }
  });
});

module.exports = router;
