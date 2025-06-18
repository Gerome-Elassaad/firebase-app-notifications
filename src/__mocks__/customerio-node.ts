
// --- Manual Mock for customerio-node ---
export const mockIdentify = jest.fn();
export const mockSendEmail = jest.fn();
export const mockTriggerBroadcast = jest.fn();

export class APIClient {
  sendEmail = mockSendEmail;
  triggerBroadcast = mockTriggerBroadcast;
}

export class TrackClient {
  identify = mockIdentify;
}

export class SendEmailRequest {
  constructor(public data: any) {}
}
