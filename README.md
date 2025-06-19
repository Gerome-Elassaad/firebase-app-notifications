# Node + Express Service Starter

This is a simple API sample in Node.js with express.js based on [Google Cloud Run Quickstart](https://cloud.google.com/run/docs/quickstarts/build-and-deploy/deploy-nodejs-service).

## Getting Started

Server should run automatically when starting a workspace. To run manually, run:
```sh
npm run dev
```

## Environment Variables

Create a `.env` file in the root directory by copying the `.env.example` file:

```sh
cp .env.example .env
```

Then, fill in the required values in your `.env` file:

-   `PORT`: The port the server will listen on (defaults to 3000).
-   `WEBHOOK_SECRET_TOKEN`: A secure, random string used to verify incoming webhooks. This must match the secret token configured in your webhook sender (e.g., Customer.io).
-   `GOOGLE_APPLICATION_CREDENTIALS`: Path to your Firebase service account JSON file. This is required for Firebase integration. Download this file from your Firebase project settings.
-   `CUSTOMERIO_SITE_ID`: Your Customer.io Site ID.
-   `CUSTOMERIO_API_KEY`: Your Customer.io API Key.

## Firebase Setup

1.  Go to your Firebase project in the Firebase console.
2.  Navigate to **Project settings** > **Service accounts**.
3.  Click on **Generate new private key** and download the JSON file.
4.  Place this JSON file in your project (e.g., in a `config/` directory, but ensure it's not committed to Git if it's a public repository).
5.  Update the `GOOGLE_APPLICATION_CREDENTIALS` variable in your `.env` file to point to the path of this JSON file (e.g., `GOOGLE_APPLICATION_CREDENTIALS="./config/your-service-account-file.json"`).

## Webhook Endpoint (`/webhook`)

This application includes a `/webhook` endpoint that can receive POST requests, typically from services like Customer.io, to trigger actions such as sending Firebase push notifications.

### Security

The webhook endpoint is secured using a bearer token. You must set the `WEBHOOK_SECRET_TOKEN` environment variable to a strong, unique secret. When configuring the webhook in the external service (e.g., Customer.io), you need to include this token in the `Authorization` header as a Bearer token:

`Authorization: Bearer your-secret-token`

### Expected Payload for Firebase Push Notifications

To trigger a Firebase push notification via the webhook, send a POST request to `/webhook` with a JSON body like this:

```json
{
  "notification": {
    "title": "Your Order Update",
    "body": "Your order #12345 has been shipped!"
  },
  "recipient": {
    "deviceToken": "fcm_device_token_for_the_user"
  }
}
```

-   `notification.title`: The title of the push notification.
-   `notification.body`: The body content of the push notification.
-   `recipient.deviceToken`: The Firebase Cloud Messaging (FCM) token of the device to send the notification to.

### Testing the Webhook

You can test the `/webhook` endpoint using `curl` or a tool like Postman.

**Using `curl`:**

Replace `your-secret-token`, `YOUR_SERVER_ADDRESS`, `Your Notification Title`, `Your Notification Body`, and `TARGET_DEVICE_FCM_TOKEN` with actual values.

```sh
curl -X POST \
  http://YOUR_SERVER_ADDRESS:3000/webhook \
  -H "Authorization: Bearer your-secret-token" \
  -H "Content-Type: application/json" \
  -d '{
        "notification": {
          "title": "Your Notification Title",
          "body": "Your Notification Body"
        },
        "recipient": {
          "deviceToken": "TARGET_DEVICE_FCM_TOKEN"
        }
      }'
```

If successful, the server will respond with a `200 OK` status and the message "Webhook processed successfully." You should also see log output in the server console indicating the notification was sent.

## Other Endpoints

-   `/`: A simple GET endpoint that returns "Hello {NAME}!".
-   `/send-notification`: POST endpoint to send a transactional notification via Firebase and Customer.io email.
    -   Requires `userId`, `userEmail`, `deviceToken`, `title`, `body`.
-   `/broadcast`: POST endpoint to send a broadcast notification via Firebase and Customer.io.
    -   Requires `title`, `body`.
