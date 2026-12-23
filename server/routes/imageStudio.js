import { Router } from 'express';
import multer from 'multer';
import {
  ImageStudioError,
  isRemoveBgConfigured,
  removeBackgroundWithApi,
} from '../services/removeBackground.js';

const router = Router();

const MAX_FILE_BYTES = 12 * 1024 * 1024; // 12 MB
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_BYTES,
    files: 1,
  },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_MIME_TYPES.has((file.mimetype || '').toLowerCase())) {
      cb(
        new ImageStudioError(
          415,
          'UNSUPPORTED_IMAGE',
          'Unsupported image format',
          'Please upload a JPG, PNG, or WEBP product photograph.'
        )
      );
      return;
    }
    cb(null, true);
  },
});

// Lightweight capability check — never reveals the API key
router.get('/status', (_req, res) => {
  res.json({
    ok: true,
    configured: isRemoveBgConfigured(),
    provider: 'remove.bg',
    maxUploadMb: 12,
  });
});

// POST /api/image-studio/remove-background
router.post('/remove-background', (req, res) => {
  upload.single('image')(req, res, async (uploadErr) => {
    if (uploadErr) {
      if (uploadErr instanceof multer.MulterError) {
        if (uploadErr.code === 'LIMIT_FILE_SIZE') {
          return res.status(413).json({
            ok: false,
            code: 'IMAGE_TOO_LARGE',
            error: 'Image too large',
            detail: 'Please choose an image smaller than 12 MB.',
          });
        }
        return res.status(400).json({
          ok: false,
          code: 'UPLOAD_ERROR',
          error: 'Could not read uploaded image',
          detail: uploadErr.message,
        });
      }

      if (uploadErr instanceof ImageStudioError) {
        return res.status(uploadErr.status).json({
          ok: false,
          code: uploadErr.code,
          error: uploadErr.message,
          detail: uploadErr.detail,
        });
      }

      return res.status(400).json({
        ok: false,
        code: 'UPLOAD_ERROR',
        error: 'Upload failed',
        detail: uploadErr?.message || 'Invalid upload request.',
      });
    }

    if (!req.file || !req.file.buffer?.length) {
      return res.status(400).json({
        ok: false,
        code: 'MISSING_IMAGE',
        error: 'No image uploaded',
        detail: 'Attach a product photo under the "image" multipart field.',
      });
    }

    try {
      const result = await removeBackgroundWithApi(req.file);
      const base64 = result.buffer.toString('base64');
      const dataUrl = `data:${result.contentType};base64,${base64}`;

      return res.json({
        ok: true,
        imageDataUrl: dataUrl,
        contentType: result.contentType,
        byteLength: result.byteLength,
        width: result.width,
        height: result.height,
        creditsCharged: result.creditsCharged,
        originalFileName: req.file.originalname,
        processedAt: new Date().toISOString(),
        foreground: {
          top: result.foregroundTop,
          left: result.foregroundLeft,
          width: result.foregroundWidth,
          height: result.foregroundHeight,
        },
      });
    } catch (err) {
      if (err instanceof ImageStudioError) {
        return res.status(err.status).json({
          ok: false,
          code: err.code,
          error: err.message,
          detail: err.detail,
        });
      }

      return res.status(500).json({
        ok: false,
        code: 'INTERNAL_ERROR',
        error: 'Unexpected image processing error',
        detail: 'Please try again shortly.',
      });
    }
  });
});

export default router;
