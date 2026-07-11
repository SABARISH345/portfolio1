import multer from 'multer';

// Configure Multer to use memory storage (files are stored in RAM, not disk)
const storage = multer.memoryStorage();

// File filter to accept only image files
const fileFilter = (req: any, file: Express.Multer.File, callback: multer.FileFilterCallback) => {
  const allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/svg+xml'
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    callback(null, true);
  } else {
    callback(new Error('Unsupported image format. Allowed formats: JPEG, PNG, WebP, GIF, SVG.'));
  }
};

// Configure Multer upload middleware
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB limit
  },
  fileFilter: fileFilter,
});

// Export single-file upload middleware for field name "image"
export const uploadSingleImage = upload.single('image');

// Profile-photo-specific file filter (only JPEG, PNG, WebP - no GIF, SVG, PDF)
const profilePhotoFileFilter = (req: any, file: Express.Multer.File, callback: multer.FileFilterCallback) => {
  const allowedMimeTypes = [
    'image/jpeg',
    'image/png',
    'image/webp'
  ];

  if (allowedMimeTypes.includes(file.mimetype)) {
    callback(null, true);
  } else {
    callback(new Error('Unsupported image format for profile photo. Allowed formats: JPEG, PNG, WebP.'));
  }
};

// Configure Multer upload middleware for profile photos
const profilePhotoUpload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB limit
  },
  fileFilter: profilePhotoFileFilter,
});

// Export single-file upload middleware for profile photos
export const uploadProfilePhotoImage = profilePhotoUpload.single('image');

// CV-specific file filter (only PDF)
const cvFileFilter = (req: any, file: Express.Multer.File, callback: multer.FileFilterCallback) => {
  if (file.mimetype === 'application/pdf') {
    callback(null, true);
  } else {
    callback(new Error('Unsupported file format for CV. Only PDF files are allowed.'));
  }
};

// Configure Multer upload middleware for CV files
const cvUpload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB limit
  },
  fileFilter: cvFileFilter,
});

// Export single-file upload middleware for CV files
export const uploadCvFile = cvUpload.single('cv');
