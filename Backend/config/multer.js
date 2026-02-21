const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

const uploadsThumbDir = path.join(uploadsDir, 'thumbnails');
if (!fs.existsSync(uploadsThumbDir)) {
    fs.mkdirSync(uploadsThumbDir, { recursive: true });
}

const uploadsVideosDir = path.join(uploadsDir, 'videos');
if (!fs.existsSync(uploadsVideosDir)) {
    fs.mkdirSync(uploadsVideosDir, { recursive: true });
}

const uploadsNotesDir = path.join(uploadsDir, 'notes');
if (!fs.existsSync(uploadsNotesDir)) {
    fs.mkdirSync(uploadsNotesDir, { recursive: true });
}

const uploadsProfileDir = path.join(uploadsDir, 'profile');
if (!fs.existsSync(uploadsProfileDir)) {
    fs.mkdirSync(uploadsProfileDir, { recursive: true });
}

const uploadsSlidersDir = path.join(uploadsDir, 'sliders');
if (!fs.existsSync(uploadsSlidersDir)) {
    fs.mkdirSync(uploadsSlidersDir, { recursive: true });
}

// Thumbnail Upload Config
const thumbnailStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsThumbDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, 'thumbnail-' + uniqueSuffix + path.extname(file.originalname));
    },
});

const thumbnailFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error('Only image files are allowed (jpeg, jpg, png, gif)'));
    }
};

// Video Upload Config
const videoStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsVideosDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, 'video-' + uniqueSuffix + path.extname(file.originalname));
    },
});

const videoFilter = (req, file, cb) => {
    const allowedTypes = /mp4|avi|mov|mkv|webm|flv|wmv/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = /video\//;
    const mimetypeTest = mimetype.test(file.mimetype);

    if (mimetypeTest && extname) {
        return cb(null, true);
    } else {
        cb(new Error('Only video files are allowed'));
    }
};

// Notes (PDF) Upload Config
const notesStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsNotesDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, 'notes-' + uniqueSuffix + path.extname(file.originalname));
    },
});

const notesFilter = (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
        return cb(null, true);
    } else {
        cb(new Error('Only PDF files are allowed'));
    }
};

// Profile Image Upload Config
const profileStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsProfileDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
    },
});

const profileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error('Only image files are allowed (jpeg, jpg, png, gif)'));
    }
};

// Slider Image Upload Config
const sliderStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsSlidersDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, 'slider-' + uniqueSuffix + path.extname(file.originalname));
    },
});

const sliderFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error('Only image files are allowed for sliders (jpeg, jpg, png, gif)'));
    }
};

module.exports = {
    uploadThumbnail: multer({
        storage: thumbnailStorage,
        fileFilter: thumbnailFilter,
        limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    }),
    uploadVideo: multer({
        storage: videoStorage,
        fileFilter: videoFilter,
        limits: { fileSize: 500 * 1024 * 1024 }, // 500MB limit
    }),
    uploadNotes: multer({
        storage: notesStorage,
        fileFilter: notesFilter,
        limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    }),
    uploadProfile: multer({
        storage: profileStorage,
        fileFilter: profileFilter,
        limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    }),
    uploadSlider: multer({
        storage: sliderStorage,
        fileFilter: sliderFilter,
        limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    }),
};