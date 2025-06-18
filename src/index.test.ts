
import request from 'supertest';
import app from './index';
import * as admin from 'firebase-admin';
import { mockIdentify, mockSendEmail, mockTriggerBroadcast } from './__mocks__/customerio-node';

// --- Mock Firebase Admin ---
const mockFirebaseSend = jest.fn();
const mockFirestoreSet = jest.fn();

jest.mock('firebase-admin', () => ({
  initializeApp: jest.fn(),
  credential: { cert: jest.fn() },
  messaging: () => ({ send: mockFirebaseSend }),
  firestore: () => ({
    collection: () => ({ doc: () => ({ set: mockFirestoreSet }) }),
  }),
}));

const WEBHOOK_SECRET_TOKEN = process.env.WEBHOOK_SECRET_TOKEN || 'your-secret-token';

describe('API Endpoints', () => {

  beforeEach(() => {
    // Clear all mock history and reset any custom return values before each test
    jest.clearAllMocks();
    
    // Reset mocks to their default successful state for each test
    mockFirebaseSend.mockResolvedValue({ messageId: 'mock-message-id' });
    mockFirestoreSet.mockResolvedValue({});
    mockIdentify.mockResolvedValue({});
    mockSendEmail.mockResolvedValue({});
    mockTriggerBroadcast.mockResolvedValue({});
  });

  describe('GET /', () => {
    it('should return "Hello World!"', async () => {
      const response = await request(app).get('/');
      expect(response.status).toBe(200);
      expect(response.text).toBe('Hello World!');
    });
  });

  describe('POST /webhook', () => {
    it('should handle Firebase user update successfully', async () => {
      const payload = { firebase: { action: 'updateUser', userId: 'fb-user', data: { plan: 'premium' } } };
      const response = await request(app).post('/webhook').set('Authorization', `Bearer ${WEBHOOK_SECRET_TOKEN}`).send(payload);
      expect(response.status).toBe(200);
      expect(mockFirestoreSet).toHaveBeenCalledWith({ plan: 'premium' }, { merge: true });
    });

    it('should handle Customer.io person update successfully', async () => {
      const payload = { customerio: { action: 'updatePerson', userId: 'cio-user', attributes: { last_login: 'now' } } };
      const response = await request(app).post('/webhook').set('Authorization', `Bearer ${WEBHOOK_SECRET_TOKEN}`).send(payload);
      expect(response.status).toBe(200);
      expect(mockIdentify).toHaveBeenCalledWith('cio-user', { last_login: 'now' });
    });
  });

  describe('POST /send-notification', () => {
    const payload = { userId: 'u1', userEmail: 'u1@a.com', deviceToken: 'd1', title: 'T1', body: 'B1' };

    it('should send notifications successfully', async () => {
      const response = await request(app).post('/send-notification').send(payload);
      expect(response.status).toBe(200);
      expect(mockFirebaseSend).toHaveBeenCalled();
      expect(mockSendEmail).toHaveBeenCalled();
    });

    it('should return 500 if a service fails', async () => {
      mockFirebaseSend.mockRejectedValueOnce(new Error('Firebase down'));
      const response = await request(app).post('/send-notification').send(payload);
      expect(response.status).toBe(500);
    });
  });

  describe('POST /broadcast', () => {
    const payload = { title: 'Broadcast Title', body: 'Broadcast Body' };

    it('should trigger broadcasts successfully', async () => {
      const response = await request(app).post('/broadcast').send(payload);
      expect(response.status).toBe(200);
      expect(mockFirebaseSend).toHaveBeenCalled();
      expect(mockTriggerBroadcast).toHaveBeenCalled();
    });

    it('should return 500 if a broadcast service fails', async () => {
      mockTriggerBroadcast.mockRejectedValueOnce(new Error('CIO Broadcast down'));
      const response = await request(app).post('/broadcast').send(payload);
      expect(response.status).toBe(500);
    });
  });
});
