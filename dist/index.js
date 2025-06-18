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
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = __importDefault(require("express"));
var body_parser_1 = __importDefault(require("body-parser"));
var admin = __importStar(require("firebase-admin"));
var customerio_node_1 = require("customerio-node");
var app = (0, express_1.default)();
app.use(body_parser_1.default.json());
// --- Configuration ---
var FIREBASE_SERVICE_ACCOUNT_PATH = process.env.GOOGLE_APPLICATION_CREDENTIALS || '../google-services.json';
var FIREBASE_BROADCAST_TOPIC = 'all_users';
var CUSTOMERIO_SITE_ID = process.env.CUSTOMERIO_SITE_ID || '';
var CUSTOMERIO_TRANSACTIONAL_MESSAGE_ID = '1';
var CUSTOMERIO_BROADCAST_ID = 1;
var CUSTOMERIO_SEGMENT_ID = 2;
var WEBHOOK_SECRET_TOKEN = process.env.WEBHOOK_SECRET_TOKEN || 'your-secret-token';
// --- Initialization ---
try {
    var serviceAccount = require(FIREBASE_SERVICE_ACCOUNT_PATH);
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
    });
    console.log("Firebase Admin SDK initialized successfully.");
}
catch (error) {
    console.warn("Warning: Firebase service account not found at ".concat(FIREBASE_SERVICE_ACCOUNT_PATH, ". Firebase features will be disabled."));
}
var cioAppAPI = new customerio_node_1.APIClient(process.env.CUSTOMERIO_API_KEY || '');
var cioTrack = new customerio_node_1.TrackClient(CUSTOMERIO_SITE_ID, process.env.CUSTOMERIO_API_KEY || '');
if (!process.env.CUSTOMERIO_API_KEY) {
    console.warn("Warning: CUSTOMERIO_API_KEY environment variable not set. Customer.io features will be disabled.");
}
if (!CUSTOMERIO_SITE_ID) {
    console.warn("Warning: CUSTOMERIO_SITE_ID environment variable not set. Customer.io tracking features will be disabled.");
}
// --- Webhook Security Middleware ---
var verifyWebhookSecret = function (req, res, next) {
    var authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).send('Unauthorized: Missing or invalid authorization header.');
    }
    var token = authHeader.split(' ')[1];
    if (token !== WEBHOOK_SECRET_TOKEN) {
        return res.status(403).send('Forbidden: Invalid token.');
    }
    next();
};
// --- Routes ---
app.get('/', function (req, res) {
    var name = process.env.NAME || 'World';
    res.send("Hello ".concat(name, "!"));
});
/**
 * Custom webhook endpoint to handle GET and POST requests from various services.
 */
app.all('/webhook', verifyWebhookSecret, function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var _a, firebase, customerio, userId, data, userId, attributes, error_1;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                // GET request for simple verification (e.g., by some webhook providers)
                if (req.method === 'GET') {
                    return [2 /*return*/, res.status(200).send('Webhook endpoint is active.')];
                }
                if (!(req.method === 'POST')) return [3 /*break*/, 7];
                _a = req.body, firebase = _a.firebase, customerio = _a.customerio;
                console.log('Received webhook payload:', req.body);
                _b.label = 1;
            case 1:
                _b.trys.push([1, 6, , 7]);
                if (!(firebase && firebase.action === 'updateUser' && firebase.userId && firebase.data)) return [3 /*break*/, 3];
                userId = firebase.userId, data = firebase.data;
                return [4 /*yield*/, admin.firestore().collection('users').doc(userId).set(data, { merge: true })];
            case 2:
                _b.sent();
                console.log("Firebase: Updated user ".concat(userId, " with data:"), data);
                _b.label = 3;
            case 3:
                if (!(customerio && customerio.action === 'updatePerson' && customerio.userId && customerio.attributes)) return [3 /*break*/, 5];
                userId = customerio.userId, attributes = customerio.attributes;
                return [4 /*yield*/, cioTrack.identify(userId, attributes)];
            case 4:
                _b.sent();
                console.log("Customer.io: Updated person ".concat(userId, " with attributes:"), attributes);
                _b.label = 5;
            case 5: return [2 /*return*/, res.status(200).send('Webhook processed successfully.')];
            case 6:
                error_1 = _b.sent();
                console.error('Webhook processing error:', error_1);
                return [2 /*return*/, res.status(500).send('An error occurred during webhook processing.')];
            case 7:
                // Handle other methods
                res.setHeader('Allow', 'GET, POST');
                res.status(405).send('Method Not Allowed');
                return [2 /*return*/];
        }
    });
}); });
/**
 * Sends a transactional (one-to-one) notification to a specific user.
 */
app.post('/send-notification', function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var _a, userId, userEmail, deviceToken, title, body, firebaseMessage, emailRequest, error_2;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _a = req.body, userId = _a.userId, userEmail = _a.userEmail, deviceToken = _a.deviceToken, title = _a.title, body = _a.body;
                if (!userId || !userEmail || !deviceToken || !title || !body) {
                    return [2 /*return*/, res.status(400).send('Missing one or more required fields: userId, userEmail, deviceToken, title, body')];
                }
                _b.label = 1;
            case 1:
                _b.trys.push([1, 4, , 5]);
                firebaseMessage = { notification: { title: title, body: body }, token: deviceToken };
                return [4 /*yield*/, admin.messaging().send(firebaseMessage)];
            case 2:
                _b.sent();
                console.log("Successfully sent Firebase notification to user ".concat(userId));
                emailRequest = new customerio_node_1.SendEmailRequest({
                    to: userEmail,
                    transactional_message_id: CUSTOMERIO_TRANSACTIONAL_MESSAGE_ID,
                    message_data: { name: 'Customer', title: title, body: body },
                    identifiers: { id: userId },
                });
                return [4 /*yield*/, cioAppAPI.sendEmail(emailRequest)];
            case 3:
                _b.sent();
                console.log("Successfully sent Customer.io email to user ".concat(userId));
                res.status(200).send('Notification sent successfully to all services.');
                return [3 /*break*/, 5];
            case 4:
                error_2 = _b.sent();
                console.error('Error sending notification:', error_2);
                res.status(500).send('An error occurred while sending the notification.');
                return [3 /*break*/, 5];
            case 5: return [2 /*return*/];
        }
    });
}); });
/**
 * Broadcasts a notification to all users subscribed to a topic.
 */
app.post('/broadcast', function (req, res) { return __awaiter(void 0, void 0, void 0, function () {
    var _a, title, body, firebaseMessage, firebaseResponse, cioResponse, error_3;
    return __generator(this, function (_b) {
        switch (_b.label) {
            case 0:
                _a = req.body, title = _a.title, body = _a.body;
                if (!title || !body) {
                    return [2 /*return*/, res.status(400).send('Missing required fields: title, body')];
                }
                _b.label = 1;
            case 1:
                _b.trys.push([1, 4, , 5]);
                firebaseMessage = {
                    notification: { title: title, body: body },
                    topic: FIREBASE_BROADCAST_TOPIC,
                };
                return [4 /*yield*/, admin.messaging().send(firebaseMessage)];
            case 2:
                firebaseResponse = _b.sent();
                console.log("Firebase broadcast sent to topic '".concat(FIREBASE_BROADCAST_TOPIC, "'. Response:"), firebaseResponse);
                return [4 /*yield*/, cioAppAPI.triggerBroadcast(CUSTOMERIO_BROADCAST_ID, { title: title, body: body }, { segment: { id: CUSTOMERIO_SEGMENT_ID } })];
            case 3:
                cioResponse = _b.sent();
                console.log('Customer.io broadcast triggered. Response:', cioResponse);
                res.status(200).send('Broadcasts initiated successfully.');
                return [3 /*break*/, 5];
            case 4:
                error_3 = _b.sent();
                console.error('Error sending broadcast:', error_3);
                res.status(500).send('An error occurred while sending the broadcast.');
                return [3 /*break*/, 5];
            case 5: return [2 /*return*/];
        }
    });
}); });
// --- Server Start ---
var port = parseInt(process.env.PORT || '3000');
app.listen(port, function () {
    console.log("Server listening for requests on port ".concat(port));
});
//# sourceMappingURL=index.js.map