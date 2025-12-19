import multer, { FileFilterCallback } from 'multer'
import { Request } from 'express'
import { logger } from '../utils/logger.util'

// Allowed file types
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
const ALLOWED_DOCUMENT_TYPES = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']

// File size limits (in bytes)
const MAX_IMAGE_SIZE = 5 * 1024 * 1024 // 5MB
const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024 // 10MB

// Configure memory storage (files stored in memory as Buffer)
const storage = multer.memoryStorage()

// File filter for images
const imageFileFilter = (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
  if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    cb(null, true)
  } else {
    logger.warn('Invalid image file type attempted', {
      mimetype: file.mimetype,
      filename: file.originalname,
    })
    cb(new Error(`Invalid file type. Only ${ALLOWED_IMAGE_TYPES.join(', ')} are allowed`))
  }
}

// File filter for documents
const documentFileFilter = (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
  if (ALLOWED_DOCUMENT_TYPES.includes(file.mimetype)) {
    cb(null, true)
  } else {
    logger.warn('Invalid document file type attempted', {
      mimetype: file.mimetype,
      filename: file.originalname,
    })
    cb(new Error(`Invalid file type. Only ${ALLOWED_DOCUMENT_TYPES.join(', ')} are allowed`))
  }
}

// Image upload middleware (single)
export const uploadImage = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: { fileSize: MAX_IMAGE_SIZE },
}).single('image')

// Multiple images upload middleware
export const uploadImages = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: { fileSize: MAX_IMAGE_SIZE, files: 10 },
}).array('images', 10)

// Document upload middleware
export const uploadDocument = multer({
  storage,
  fileFilter: documentFileFilter,
  limits: { fileSize: MAX_DOCUMENT_SIZE },
}).single('document')

// Generic file upload with custom options
export const createUploadMiddleware = (options: {
  allowedTypes: string[]
  maxSize: number
  fieldName: string
  multiple?: boolean
  maxFiles?: number
}) => {
  const fileFilter = (_req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
    if (options.allowedTypes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error(`Invalid file type. Only ${options.allowedTypes.join(', ')} are allowed`))
    }
  }

  const upload = multer({
    storage,
    fileFilter,
    limits: {
      fileSize: options.maxSize,
      files: options.maxFiles || 1,
    },
  })

  return options.multiple
    ? upload.array(options.fieldName, options.maxFiles || 10)
    : upload.single(options.fieldName)
}

export default {
  uploadImage,
  uploadImages,
  uploadDocument,
  createUploadMiddleware,
}