import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer } from 'http';
import { Server } from 'socket.io';

import connectDB from './config/db.js';
import errorHandler from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import documentRoutes from './routes/documentRoutes.js';
import flashcardRoutes from './routes/flashcardRoutes.js';
import quizRoutes from './routes/quizRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import progressRoutes from './routes/progressRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';

// =========================================================
// ES MODULE __dirname
// =========================================================

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// =========================================================
// INITIALIZE EXPRESS
// =========================================================

const app = express();

// =========================================================
// CONNECT DATABASE
// =========================================================

connectDB();

// =========================================================
// CORS CONFIGURATION
// =========================================================

const allowedOrigins = [
    'https://neuroflux-six.vercel.app',
    'http://localhost:5173',
    'http://localhost:3000'
];

const corsOptions = {
    origin: function (origin, callback) {

        // Allow requests without an Origin header
        // Useful for Postman/server-to-server requests
        if (!origin) {
            return callback(null, true);
        }

        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        console.log('CORS blocked origin:', origin);

        return callback(
            new Error(`Origin ${origin} is not allowed by CORS`)
        );
    },

    methods: [
        'GET',
        'POST',
        'PUT',
        'DELETE',
        'PATCH',
        'OPTIONS'
    ],

    allowedHeaders: [
        'Content-Type',
        'Authorization'
    ],

    credentials: true,

    optionsSuccessStatus: 204
};

// IMPORTANT:
// This must come BEFORE your API routes.
//
// Do NOT add:
// app.options('*', cors(corsOptions));
//
// Newer Express/router versions can throw:
// PathError: Missing parameter name
//

app.use(cors(corsOptions));

// =========================================================
// BODY PARSERS
// =========================================================

app.use(express.json());

app.use(
    express.urlencoded({
        extended: true
    })
);

// =========================================================
// STATIC UPLOADS
// =========================================================

app.use(
    '/uploads',
    express.static(
        path.join(__dirname, 'uploads')
    )
);

// =========================================================
// API ROUTES
// =========================================================

app.use(
    '/api/auth',
    authRoutes
);

app.use(
    '/api/documents',
    documentRoutes
);

app.use(
    '/api/flashcards',
    flashcardRoutes
);

app.use(
    '/api/quizzes',
    quizRoutes
);

app.use(
    '/api/ai',
    aiRoutes
);

app.use(
    '/api/progress',
    progressRoutes
);

app.use(
    '/api/chat',
    chatRoutes
);

app.use(
    '/api/leaderboard',
    leaderboardRoutes
);

// =========================================================
// 404 HANDLER
// =========================================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Route not found',
        statusCode: 404
    });
});

// =========================================================
// ERROR HANDLER
// =========================================================

app.use(errorHandler);

// =========================================================
// CREATE HTTP SERVER
// =========================================================

const httpServer = createServer(app);

// =========================================================
// SOCKET.IO
// =========================================================

const io = new Server(httpServer, {
    cors: {
        origin: allowedOrigins,

        methods: [
            'GET',
            'POST'
        ],

        credentials: true
    }
});

// =========================================================
// SOCKET CONNECTION
// =========================================================

io.on('connection', (socket) => {

    console.log(
        'Socket connected:',
        socket.id
    );

    // Optional game handlers
    try {

        if (typeof require !== 'undefined') {

            const initGameHandlers =
                require('./games/index.js')?.default;

            if (
                typeof initGameHandlers === 'function'
            ) {
                initGameHandlers(
                    io,
                    socket
                );
            }
        }

    } catch (error) {

        console.log(
            'Game handlers not loaded:',
            error.message
        );
    }

    socket.on('disconnect', () => {

        console.log(
            'Socket disconnected:',
            socket.id
        );
    });
});

// =========================================================
// START SERVER
// =========================================================

const PORT = process.env.PORT || 8000;

httpServer.listen(
    PORT,
    () => {
        console.log(
            `Server running on port ${PORT}`
        );
    }
);

// =========================================================
// UNHANDLED REJECTION
// =========================================================

process.on(
    'unhandledRejection',
    (err) => {

        console.error(
            'Unhandled Rejection:',
            err.message
        );

        process.exit(1);
    }
);