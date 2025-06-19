"use strict";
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
var supertest_1 = __importDefault(require("supertest"));
var index_1 = __importDefault(require("./index"));
var customerio_node_1 = require("./__mocks__/customerio-node");
// --- Mock Firebase Admin ---
var mockFirebaseSend = jest.fn();
var mockFirestoreSet = jest.fn();
jest.mock('firebase-admin', function () { return ({
    initializeApp: jest.fn(),
    credential: { cert: jest.fn() },
    messaging: function () { return ({ send: mockFirebaseSend }); },
    firestore: function () { return ({
        collection: function () { return ({ doc: function () { return ({ set: mockFirestoreSet }); } }); },
    }); },
}); });
var WEBHOOK_SECRET_TOKEN = process.env.WEBHOOK_SECRET_TOKEN || 'your-secret-token';
describe('API Endpoints', function () {
    beforeEach(function () {
        // Clear all mock history and reset any custom return values before each test
        jest.clearAllMocks();
        // Reset mocks to their default successful state for each test
        mockFirebaseSend.mockResolvedValue({ messageId: 'mock-message-id' });
        mockFirestoreSet.mockResolvedValue({});
        customerio_node_1.mockIdentify.mockResolvedValue({});
        customerio_node_1.mockSendEmail.mockResolvedValue({});
        customerio_node_1.mockTriggerBroadcast.mockResolvedValue({});
    });
    describe('GET /', function () {
        it('should return "Hello World!"', function () { return __awaiter(void 0, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, supertest_1.default)(index_1.default).get('/')];
                    case 1:
                        response = _a.sent();
                        expect(response.status).toBe(200);
                        expect(response.text).toBe('Hello World!');
                        return [2 /*return*/];
                }
            });
        }); });
    });
    describe('POST /webhook', function () {
        it('should handle Firebase user update successfully', function () { return __awaiter(void 0, void 0, void 0, function () {
            var payload, response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        payload = { firebase: { action: 'updateUser', userId: 'fb-user', data: { plan: 'premium' } } };
                        return [4 /*yield*/, (0, supertest_1.default)(index_1.default).post('/webhook').set('Authorization', "Bearer ".concat(WEBHOOK_SECRET_TOKEN)).send(payload)];
                    case 1:
                        response = _a.sent();
                        expect(response.status).toBe(200);
                        expect(mockFirestoreSet).toHaveBeenCalledWith({ plan: 'premium' }, { merge: true });
                        return [2 /*return*/];
                }
            });
        }); });
        it('should handle Customer.io person update successfully', function () { return __awaiter(void 0, void 0, void 0, function () {
            var payload, response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        payload = { customerio: { action: 'updatePerson', userId: 'cio-user', attributes: { last_login: 'now' } } };
                        return [4 /*yield*/, (0, supertest_1.default)(index_1.default).post('/webhook').set('Authorization', "Bearer ".concat(WEBHOOK_SECRET_TOKEN)).send(payload)];
                    case 1:
                        response = _a.sent();
                        expect(response.status).toBe(200);
                        expect(customerio_node_1.mockIdentify).toHaveBeenCalledWith('cio-user', { last_login: 'now' });
                        return [2 /*return*/];
                }
            });
        }); });
        it('should handle Firebase push notification via webhook successfully', function () { return __awaiter(void 0, void 0, void 0, function () {
            var payload, response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        payload = {
                            notification: { title: 'Webhook Test', body: 'Webhook Body Test' },
                            recipient: { deviceToken: 'webhook-device-token' }
                        };
                        return [4 /*yield*/, (0, supertest_1.default)(index_1.default)
                                .post('/webhook')
                                .set('Authorization', "Bearer ".concat(WEBHOOK_SECRET_TOKEN))
                                .send(payload)];
                    case 1:
                        response = _a.sent();
                        expect(response.status).toBe(200);
                        expect(response.text).toBe('Webhook processed successfully.');
                        expect(mockFirebaseSend).toHaveBeenCalledWith({
                            notification: { title: 'Webhook Test', body: 'Webhook Body Test' },
                            token: 'webhook-device-token'
                        });
                        return [2 /*return*/];
                }
            });
        }); });
        it('should return 401 if no auth token is provided for webhook', function () { return __awaiter(void 0, void 0, void 0, function () {
            var payload, response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        payload = { notification: { title: 'Test', body: 'Test' } };
                        return [4 /*yield*/, (0, supertest_1.default)(index_1.default).post('/webhook').send(payload)];
                    case 1:
                        response = _a.sent();
                        expect(response.status).toBe(401);
                        return [2 /*return*/];
                }
            });
        }); });
        it('should return 403 if invalid auth token is provided for webhook', function () { return __awaiter(void 0, void 0, void 0, function () {
            var payload, response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        payload = { notification: { title: 'Test', body: 'Test' } };
                        return [4 /*yield*/, (0, supertest_1.default)(index_1.default)
                                .post('/webhook')
                                .set('Authorization', 'Bearer invalid-token')
                                .send(payload)];
                    case 1:
                        response = _a.sent();
                        expect(response.status).toBe(403);
                        return [2 /*return*/];
                }
            });
        }); });
        it('should return 200 for GET request to webhook for verification', function () { return __awaiter(void 0, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, supertest_1.default)(index_1.default)
                            .get('/webhook')
                            .set('Authorization', "Bearer ".concat(WEBHOOK_SECRET_TOKEN))];
                    case 1:
                        response = _a.sent();
                        expect(response.status).toBe(200);
                        expect(response.text).toBe('Webhook endpoint is active.');
                        return [2 /*return*/];
                }
            });
        }); });
        it('should return 405 for unsupported method on webhook', function () { return __awaiter(void 0, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, supertest_1.default)(index_1.default)
                            .put('/webhook') // Using PUT as an example of an unsupported method
                            .set('Authorization', "Bearer ".concat(WEBHOOK_SECRET_TOKEN))
                            .send({})];
                    case 1:
                        response = _a.sent();
                        expect(response.status).toBe(405);
                        expect(response.text).toBe('Method Not Allowed');
                        return [2 /*return*/];
                }
            });
        }); });
    });
    describe('POST /send-notification', function () {
        var payload = { userId: 'u1', userEmail: 'u1@a.com', deviceToken: 'd1', title: 'T1', body: 'B1' };
        it('should send notifications successfully', function () { return __awaiter(void 0, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, supertest_1.default)(index_1.default).post('/send-notification').send(payload)];
                    case 1:
                        response = _a.sent();
                        expect(response.status).toBe(200);
                        expect(mockFirebaseSend).toHaveBeenCalled();
                        expect(customerio_node_1.mockSendEmail).toHaveBeenCalled();
                        return [2 /*return*/];
                }
            });
        }); });
        it('should return 500 if a service fails', function () { return __awaiter(void 0, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        mockFirebaseSend.mockRejectedValueOnce(new Error('Firebase down'));
                        return [4 /*yield*/, (0, supertest_1.default)(index_1.default).post('/send-notification').send(payload)];
                    case 1:
                        response = _a.sent();
                        expect(response.status).toBe(500);
                        return [2 /*return*/];
                }
            });
        }); });
    });
    describe('POST /broadcast', function () {
        var payload = { title: 'Broadcast Title', body: 'Broadcast Body' };
        it('should trigger broadcasts successfully', function () { return __awaiter(void 0, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, supertest_1.default)(index_1.default).post('/broadcast').send(payload)];
                    case 1:
                        response = _a.sent();
                        expect(response.status).toBe(200);
                        expect(mockFirebaseSend).toHaveBeenCalled();
                        expect(customerio_node_1.mockTriggerBroadcast).toHaveBeenCalled();
                        return [2 /*return*/];
                }
            });
        }); });
        it('should return 500 if a broadcast service fails', function () { return __awaiter(void 0, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        customerio_node_1.mockTriggerBroadcast.mockRejectedValueOnce(new Error('CIO Broadcast down'));
                        return [4 /*yield*/, (0, supertest_1.default)(index_1.default).post('/broadcast').send(payload)];
                    case 1:
                        response = _a.sent();
                        expect(response.status).toBe(500);
                        return [2 /*return*/];
                }
            });
        }); });
    });
});
//# sourceMappingURL=index.test.js.map