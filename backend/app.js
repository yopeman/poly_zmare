import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import rate_limit from 'express-rate-limit';
import authRoutes from './routes/authRoutes.js';
import mezmurRoutes from './routes/mezmurRoutes.js';
import path from 'path';
import { fileURLToPath } from 'url';
import viewRoutes from './routes/viewRoutes.js';
import { notFoundHandler, errorHandler } from './utils/error-handlers.js';
import request_parser from './utils/request_parser.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(cors());
app.use(helmet());
app.use(express.static(path.join('public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(request_parser);

app.use('/api/auth', rate_limit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests, please try again later.'
}));

app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
    res.header("Access-Control-Allow-Headers", "Content-Type");
    next();
});

app.get("/reset-password", (req, res) => {
    const token = req.query.token || "";
    res.render("reset-password", { token });
});


mongoose.connect(process.env.MONGODB_URL)
    .catch(err => console.error('MongoDB connection error:', err));

app.get('/', (req, res) => {
    res.status(200).json('Poly zmare server is live...');
    // res.sendFile(path.json(__dirname, 'public', 'index.html'));
});

app.get('/api', (req, res) => {
    res.status(200).json('Poly zmare server is live...');
});

app.use('/api/auth', authRoutes);
app.use('/api/mezmurs', mezmurRoutes);
app.use('/', viewRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

if (process.env.NODE_ENV !== 'vercel') {
    const PORT = process.env.PORT || 7000;
    app.listen(PORT, () => {
        console.log(`Server is running on ${process.env.BASE_URL}:${PORT}`);
    });
}
export default app;
