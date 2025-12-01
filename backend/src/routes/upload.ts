import express, { Response } from 'express';
import multer from 'multer';
import { authenticateToken, AuthRequest } from '../utils/auth';
import { uploadToS3 } from '../utils/s3';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// Upload photo
router.post('/photo', authenticateToken, upload.single('photo'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Generate unique filename
    const fileExtension = req.file.originalname.split('.').pop();
    const fileName = `delivery-photos/${req.userId}/${uuidv4()}.${fileExtension}`;

    // Upload to S3
    const photoUrl = await uploadToS3(
      req.file.buffer,
      fileName,
      req.file.mimetype
    );

    res.json({ photoUrl });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

