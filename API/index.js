
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import http from 'http';
import connectDb from './config/connectDb.js';
import rootRouter from './routes/mainRoutes.js';

import { startAuctionCron } from './cron/auctionCron.js';
import { initSocket } from './sockets/socketServer.js';
import { stripeWebhook } from './controllers/paymentController.js';

const app = express();
app.set('trust proxy', 1);

// Create the server instance
const server = http.createServer(app);

// const ALLOWED_ORIGINS = [
//     "https://codezens.com",
//     "https://www.codezens.com",
//     "http://localhost:5173",
//     "http://localhost:5174"
// ];

const ALLOWED_ORIGINS = [
    ...(process.env.CORS_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean),
    ...(process.env.NODE_ENV !== 'production' ? ['http://localhost:5173', 'http://localhost:5174'] : []),
];

app.use(cors({
    origin: ALLOWED_ORIGINS,
    credentials: true
}));

app.post('/api/v1/payments/stripe/webhook',
    express.raw({ type: 'application/json' }),
    stripeWebhook);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

connectDb();
startAuctionCron();
initSocket(server, ALLOWED_ORIGINS);

app.use('/api/v1', rootRouter);

app.get("/", (req, res) => {
    res.send("API is running successfully 🚀");
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, '0.0.0.0', () => {
    console.log(`App & Socket running on port : ${PORT}`);
});

export default server;