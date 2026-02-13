import { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from 'aws-lambda';
import * as sqs from '@aws-sdk/client-sqs';
import { getSecret } from '@aws-lambda-powertools/parameters/secrets';
import * as crypto from 'node:crypto';

const sqsClient = new sqs.SQSClient({});

const APPLICATION_SECRET_NAME = process.env.APPLICATION_SECRET_NAME;

interface AppSecrets {
  FACEBOOK_VERIFY_TOKEN: string;
  FACEBOOK_APP_SECRET: string;
}

async function getAppSecrets(): Promise<AppSecrets> {
  if (!APPLICATION_SECRET_NAME) {
    console.error('APPLICATION_SECRET_NAME environment variable is not set.');
    throw new Error('APPLICATION_SECRET_NAME environment variable is not set.');
  }
  try {
    const secrets = await getSecret<AppSecrets>(APPLICATION_SECRET_NAME, { transform: 'json' });
    if (!secrets || !secrets.FACEBOOK_APP_SECRET || !secrets.FACEBOOK_APP_SECRET) {
      console.error('Required keys (FACEBOOK_VERIFY_TOKEN, FACEBOOK_APP_SECRET) not found in the secret JSON.');
      throw new Error('Required keys not found in secret JSON.');
    }
    return secrets;
  } catch (error) {
    console.error(`Error retrieving or parsing secret ${APPLICATION_SECRET_NAME} using Powertools:`, error);
    throw new Error(`Failed to retrieve or parse secret: ${APPLICATION_SECRET_NAME}.`);
  }
}

export const handler = async (event: APIGatewayProxyEventV2): Promise<APIGatewayProxyResultV2> => {
  console.log('WebhookReceiverLambda event:', JSON.stringify(event, null, 2));

  const source = event.pathParameters?.source;

  if (source !== 'facebook') {
    console.log(`Source path parameter is "${source}", not "facebook", Ignoring.`);
    return {
      statusCode: 400,
      body: JSON.stringify({ message: 'Invalid source specified. Only "facebook" is supported.' }),
    };
  }

  const appSecrets = await getAppSecrets();

  if (event.requestContext.http.method.toUpperCase() === 'GET') {
    const queryParams = event.queryStringParameters;
    const mode = queryParams?.['hub.mode'];
    const token = queryParams?.['hub.verify_token'];
    const challenge = queryParams?.['hub.challenge'];

    if (mode === 'subscribe' && token === appSecrets.FACEBOOK_VERIFY_TOKEN) {
      console.log('Webhook verification successful.');
      return { statusCode: 200, body: challenge };
    } else {
      console.warn('Webhook verification failed.');
      return { statusCode: 403, body: JSON.stringify({ message: 'Webhook verification failed.' }) };
    }
  }

  if (event.requestContext.http.method.toUpperCase() === 'POST') {
    const signatureHeader = event.headers['x-hub-signature-256'];
    if (!signatureHeader) {
      console.warn('Missing X-Hub-Signature-256 header. Cannot verify webhook.');
      return { statusCode: 400, body: JSON.stringify({ message: 'Missing X-Hub-Signature-256 header.' }) };
    }

    if (!event.body) {
      console.log('Webhook request body is empty for POST.');
      return { statusCode: 400, body: JSON.stringify({ message: 'Empty request body for POST.' }) };
    }

    const elements = signatureHeader.split('=');
    const signatureHash = elements[1];

    const expectedHash = crypto
      .createHmac('sha256', appSecrets.FACEBOOK_APP_SECRET)
      .update(event.body, 'utf-8')
      .digest('hex');

    if (signatureHash !== expectedHash) {
      console.warn('Signature verification failed. Request is not from Facebook or has been tampered with.');
      return { statusCode: 403, body: JSON.stringify({ message: 'Signature verification failed.' }) };
    }

    const queueUrl = process.env.WEBHOOK_EVENTS_QUEUE_URL;
    if (!queueUrl) {
      console.error('WEBHOOK_EVENTS_QUEUE_URL environment variable is not set.');
      return {
        statusCode: 500,
        body: JSON.stringify({ message: 'Internal server error: Queue URL not configured.' }),
      };
    }

    try {
      const webhookPayload = JSON.parse(event.body);
      const sqsMessagePayload = {
        source: 'facebook',
        payload: webhookPayload,
      };

      const sendMessageCommand = new sqs.SendMessageCommand({
        QueueUrl: queueUrl,
        MessageBody: JSON.stringify(sqsMessagePayload),
      });

      await sqsClient.send(sendMessageCommand);
      console.log('Message sent to SQS successfully for source: facebook');

      return {
        statusCode: 200,
        body: JSON.stringify({ message: 'Webhook received successfully for facebook.' }),
      };
    } catch (error) {
      if (error instanceof SyntaxError) {
        console.error('Error parsing webhook body as JSON:', error);
        return {
          statusCode: 400,
          body: JSON.stringify({ message: 'Invalid JSON format in request body.' }),
        };
      }
      console.error('Error processing webhook or sending to SQS:', error);
      return {
        statusCode: 500,
        body: JSON.stringify({ message: 'Error processing webhook' }),
      };
    }
  }

  console.log(`Unsupported HTTP method: ${event.requestContext.http.method}`);
  return {
    statusCode: 405,
    body: JSON.stringify({ message: `HTTP method ${event.requestContext.http.method} not supported for this endpoint.` }),
  };
};