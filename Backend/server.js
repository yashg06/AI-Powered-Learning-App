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

// ES6 module __dirname alternative
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Express app
const app = express();

// Connect to MongoDB
connectDB();

/* =========================================================
   CORS CONFIGURATION
   ========================================================= */

const allowedOrigins = [
    'https://neuroflux-six.vercel.app',
    'http://localhost:5173',
    'http://localhost:3000'
];

const corsOptions = {
    origin: function (origin, callback) {

        // Allow requests without an origin
        // Example: Postman, mobile apps, server-to-server requests
        if (!origin) {
            return callback(null, true);
        }

        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        console.log('Blocked by CORS:', origin);

        return callback(new Error('Not allowed by CORS'));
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

// Apply CORS before routes
app.use(cors(corsOptions));

// Explicitly handle preflight requests
app.options('*', cors(corsOptions));

/* =========================================================
   BODY PARSERS
   ========================================================= */

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* =========================================================
   STATIC FILES
   ========================================================= */

app.use(
    '/uploads',
    express.static(path.join(__dirname, 'uploads'))
);

/* =========================================================
   API ROUTES
   ========================================================= */

app.use('/api/auth', authRoutes);

app.use('/api/documents', documentRoutes);

app.use('/api/flashcards', flashcardRoutes);

app.use('/api/quizzes', quizRoutes);

app.use('/api/ai', aiRoutes);

app.use('/api/progress', progressRoutes);

app.use('/api/chat', chatRoutes);

app.use('/api/leaderboard', leaderboardRoutes);

/* =========================================================
   404 HANDLER
   ========================================================= */

app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Route not found',
        statusCode: 404
    });
});

/* =========================================================
   ERROR HANDLER
   ========================================================= */

app.use(errorHandler);

/* =========================================================
   HTTP SERVER
   ========================================================= */

const httpServer = createServer(app);

/* =========================================================
   SOCKET.IO
   ========================================================= */

const io = new Server(httpServer, {
    cors: {
        origin: allowedOrigins,
        methods: ['GET', 'POST'],
        credentials: true
    }
});

io.on('connection', (socket) => {

    console.log('Socket connected:', socket.id);

    // Optional game handlers
    try {

        // require may not exist in ESM
        // Keeping this protected so it doesn't crash the server
        if (typeof require !== 'undefined') {
            const initGameHandlers =
                require('./games/index.js')?.default;

            if (typeof initGameHandlers === 'function') {
                initGameHandlers(io, socket);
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

/* =========================================================
   START SERVER
   ========================================================= */

const PORT = process.env.PORT || 8000;

httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

/* =========================================================
   UNHANDLED REJECTION
   ========================================================= */

process.on('unhandledRejection', (err) => {

    console.error(
        `Unhandled Rejection: ${err.message}`
    );

    process.exit(1);
});