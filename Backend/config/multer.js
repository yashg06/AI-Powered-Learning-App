import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = path.join(__dirname, '../uploads/documents');

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1E9);

        cb(null, `${uniqueSuffix}-${file.originalname}`);
    }
});


// ================================================================
// OLD FILE FILTER — PDF ONLY — kept for reference
// ================================================================

/*
const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (
        file.mimetype === 'application/pdf' ||
        extension === '.pdf'
    ) {
        cb(null, true);
    } else {
        cb(new Error('Only PDF files are allowed'), false);
    }
};
*/


// ================================================================
// NEW FILE FILTER — PDF + DOCX
// ================================================================

const fileFilter = (req, file, cb) => {

    const extension =
        path.extname(file.originalname).toLowerCase();

    // PDF MIME types
    const isPDF =
        file.mimetype === 'application/pdf' ||
        extension === '.pdf';

    // DOCX MIME types
    const isDOCX =
        file.mimetype ===
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
        extension === '.docx';

    if (isPDF || isDOCX) {
        cb(null, true);
    } else {
        cb(
            new Error('Only PDF and DOCX files are allowed'),
            false
        );
    }
};


// Configure multer

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize:
            parseInt(process.env.MAX_FILE_SIZE) ||
            10485760 // 10 MB limit
    }
});

export default upload;