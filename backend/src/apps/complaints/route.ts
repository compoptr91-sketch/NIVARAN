import { Router } from 'express';
import multer from 'multer';
import { authMiddleware } from '../../utils/auth.middleware.js';
import { parseComplaint } from './controllers/parse.js';
import { createComplaint } from './controllers/create.js';
import { listComplaints, getComplaintById } from './controllers/list.js';
import { updateComplaint } from './controllers/update.js';
import { deleteComplaint } from './controllers/delete.js';
import { searchComplaints } from './controllers/search.js';
import { submitReport, reportUploadMiddleware } from './controllers/report.js';

const router = Router();

// Multer: 20MB in-memory file upload (for evidence)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'audio/mpeg', 'audio/wav'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Allowed: JPG, PNG, WEBP, PDF, MP3, WAV'));
    }
  },
});

router.use(authMiddleware);

router.post('/parse', upload.single('file'), parseComplaint);
router.post('/', createComplaint);
router.get('/search', searchComplaints);
router.get('/', listComplaints);
router.get('/:id', getComplaintById);
router.patch('/:id', updateComplaint);
router.delete('/:id', deleteComplaint);

// Department enquiry report submission
router.post('/:id/report', reportUploadMiddleware, submitReport);

export default router;
