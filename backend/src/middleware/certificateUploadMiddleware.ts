import multer from 'multer';

// Configure Multer to use memory storage (files are stored in RAM, not disk)
const storage = multer.memoryStorage();

// File filter to accept only certificate files (images and PDFs)
const fileFilter = (req: any, file: Express.Multer.File, callback: multer.FileFilterCallback) => {
  const allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'application/pdf'
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    callback(null, true);
  } else {
    callback(new Error('Unsupported certificate format. Allowed formats: JPEG, PNG, WebP, PDF.'));
  }
};

// Configure Multer upload middleware for certificates
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB limit
  },
  fileFilter: fileFilter,
});

// Export single-file upload middleware for field name "certificate"
export const uploadCertificate = upload.single('certificate');
