"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SendEmailRequest = exports.TrackClient = exports.APIClient = exports.mockTriggerBroadcast = exports.mockSendEmail = exports.mockIdentify = void 0;
// --- Manual Mock for customerio-node ---
exports.mockIdentify = jest.fn();
exports.mockSendEmail = jest.fn();
exports.mockTriggerBroadcast = jest.fn();
class APIClient {
    constructor() {
        this.sendEmail = exports.mockSendEmail;
        this.triggerBroadcast = exports.mockTriggerBroadcast;
    }
}
exports.APIClient = APIClient;
class TrackClient {
    constructor() {
        this.identify = exports.mockIdentify;
    }
}
exports.TrackClient = TrackClient;
class SendEmailRequest {
    constructor(data) {
        this.data = data;
    }
}
exports.SendEmailRequest = SendEmailRequest;
//# sourceMappingURL=customerio-node.js.map