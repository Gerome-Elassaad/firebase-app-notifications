"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const body_parser_1 = __importDefault(require("body-parser"));
const admin = __importStar(require("firebase-admin"));
const customerio_node_1 = require("customerio-node");
const app = (0, express_1.default)();
app.use(body_parser_1.default.json());
// --- Configuration ---
const FIREBASE_SERVICE_ACCOUNT_PATH = process.env.GOOGLE_APPLICATION_CREDENTIALS || '../google-services.json';
const FIREBASE_BROADCAST_TOPIC = 'all_users';
const CUSTOMERIO_SITE_ID = process.env.CUSTOMERIO_SITE_ID || '';
const CUSTOMERIO_TRANSACTIONAL_MESSAGE_ID = '1';
const CUSTOMERIO_BROADCAST_ID = 1;
const CUSTOMERIO_SEGMENT_ID = 2;
const WEBHOOK_SECRET_TOKEN = process.env.WEBHOOK_SECRET_TOKEN || 'your-secret-token';
// --- Initialization ---
try {
    const serviceAccount = require(FIREBASE_SERVICE_ACCOUNT_PATH);
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
    });
    console.log("Firebase Admin SDK initialized successfully.");
}
catch (error) {
    console.warn(`Warning: Firebase service account not found at ${FIREBASE_SERVICE_ACCOUNT_PATH}. Firebase features will be disabled.`);
}
const cioAppAPI = new customerio_node_1.APIClient(process.env.CUSTOMERIO_API_KEY || '');
const cioTrack = new customerio_node_1.TrackClient(CUSTOMERIO_SITE_ID, process.env.CUSTOMERIO_API_KEY || '');
if (!process.env.CUSTOMERIO_API_KEY) {
    console.warn("Warning: CUSTOMERIO_API_KEY environment variable not set. Customer.io features will be disabled.");
}
if (!CUSTOMERIO_SITE_ID) {
    console.warn("Warning: CUSTOMERIO_SITE_ID environment variable not set. Customer.io tracking features will be disabled.");
}
// --- Webhook Security Middleware ---
const verifyWebhookSecret = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).send('Unauthorized: Missing or invalid authorization header.');
    }
    const token = authHeader.split(' ')[1];
    if (token !== WEBHOOK_SECRET_TOKEN) {
        return res.status(403).send('Forbidden: Invalid token.');
    }
    next();
};
// --- Helper Functions ---
const sendFirebaseNotification = async (deviceToken, title, body) => {
    const firebaseMessage = { notification: { title, body }, token: deviceToken };
    await admin.messaging().send(firebaseMessage);
    console.log(`Firebase: Sent push notification to device ${deviceToken} with title: "${title}"`);
};
// --- Routes ---
app.get('/', (req, res) => {
    const name = process.env.NAME || 'World';
    res.send(`Hello ${name}!`);
});
/**
 * Custom webhook endpoint to handle GET and POST requests from various services.
 */
app.all('/webhook', verifyWebhookSecret, async (req, res) => {
    // GET request for simple verification (e.g., by some webhook providers)
    if (req.method === 'GET') {
        return res.status(200).send('Webhook endpoint is active.');
    }
    // POST request to process incoming data
    if (req.method === 'POST') {
        const { firebase, customerio, notification, recipient } = req.body;
        console.log('Received webhook payload:', req.body);
        try {
            // --- Firebase Action (Existing) ---
            if (firebase && firebase.action === 'updateUser' && firebase.userId && firebase.data) {
                const { userId, data } = firebase;
                await admin.firestore().collection('users').doc(userId).set(data, { merge: true });
                console.log(`Firebase: Updated user ${userId} with data:`, data);
            }
            // --- Customer.io Action (Existing) ---
            if (customerio && customerio.action === 'updatePerson' && customerio.userId && customerio.attributes) {
                const { userId, attributes } = customerio;
                await cioTrack.identify(userId, attributes);
                console.log(`Customer.io: Updated person ${userId} with attributes:`, attributes);
            }
            // --- New Firebase Push Notification from Webhook ---
            if (notification && recipient && recipient.deviceToken && notification.title && notification.body) {
                const { title, body } = notification;
                const { deviceToken } = recipient;
                await sendFirebaseNotification(deviceToken, title, body);
            }
            return res.status(200).send('Webhook processed successfully.');
        }
        catch (error) {
            console.error('Webhook processing error:', error);
            return res.status(500).send('An error occurred during webhook processing.');
        }
    }
    // Handle other methods
    res.setHeader('Allow', 'GET, POST');
    res.status(405).send('Method Not Allowed');
});
/**
 * Sends a transactional (one-to-one) notification to a specific user.
 */
app.post('/send-notification', async (req, res) => {
    const { userId, userEmail, deviceToken, title, body } = req.body;
    if (!userId || !userEmail || !deviceToken || !title || !body) {
        return res.status(400).send('Missing one or more required fields: userId, userEmail, deviceToken, title, body');
    }
    try {
        await sendFirebaseNotification(deviceToken, title, body);
        // The console log for success is now inside sendFirebaseNotification,
        // but we can keep a user-specific log here if needed, or remove it.
        // For now, let's assume sendFirebaseNotification's log is sufficient.
        // console.log(`Successfully sent Firebase notification to user ${userId}`);
        const emailRequest = new customerio_node_1.SendEmailRequest({
            to: userEmail,
            transactional_message_id: CUSTOMERIO_TRANSACTIONAL_MESSAGE_ID,
            message_data: { name: 'Customer', title, body },
            identifiers: { id: userId },
        });
        await cioAppAPI.sendEmail(emailRequest);
        console.log(`Successfully sent Customer.io email to user ${userId}`);
        res.status(200).send('Notification sent successfully to all services.');
    }
    catch (error) {
        console.error('Error sending notification:', error);
        res.status(500).send('An error occurred while sending the notification.');
    }
});
/**
 * Broadcasts a notification to all users subscribed to a topic.
 */
app.post('/broadcast', async (req, res) => {
    const { title, body } = req.body;
    if (!title || !body) {
        return res.status(400).send('Missing required fields: title, body');
    }
    try {
        const firebaseMessage = {
            notification: { title, body },
            topic: FIREBASE_BROADCAST_TOPIC,
        };
        const firebaseResponse = await admin.messaging().send(firebaseMessage);
        console.log(`Firebase broadcast sent to topic '${FIREBASE_BROADCAST_TOPIC}'. Response:`, firebaseResponse);
        const cioResponse = await cioAppAPI.triggerBroadcast(CUSTOMERIO_BROADCAST_ID, { title, body }, { segment: { id: CUSTOMERIO_SEGMENT_ID } });
        console.log('Customer.io broadcast triggered. Response:', cioResponse);
        res.status(200).send('Broadcasts initiated successfully.');
    }
    catch (error) {
        console.error('Error sending broadcast:', error);
        res.status(500).send('An error occurred while sending the broadcast.');
    }
});
// --- Server Start ---
const port = parseInt(process.env.PORT || '3000');
if (require.main === module) {
    app.listen(port, () => {
        console.log(`Server listening for requests on port ${port}`);
    });
}
exports.default = app;
//# sourceMappingURL=index.js.map