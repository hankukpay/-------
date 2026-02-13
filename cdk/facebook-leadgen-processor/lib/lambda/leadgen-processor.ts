import { Context, SQSEvent, SQSHandler } from 'aws-lambda';
import mysql from 'mysql2/promise';
import { getSecret } from '@aws-lambda-powertools/parameters/secrets';

const CRMDB_SECRET_ARN = process.env.CRMDB_SECRET_ARN;
const CRMDB_CLUSTER_ENDPOINT = process.env.CRMDB_CLUSTER_ENDPOINT;
const CRMDB_NAME = process.env.CRMDB_NAME;

interface DbCredentials {
  username: string;
  password: string;
}

let connection: mysql.Connection | undefined;

async function getDbConnection(): Promise<mysql.Connection> {
  if (connection) {
    return connection;
  }

  if (!CRMDB_SECRET_ARN || !CRMDB_CLUSTER_ENDPOINT || !CRMDB_NAME) {
    console.error('Database environment variables (CRMDB_SECRET_ARN, CRMDB_CLUSTER_ENDPOINT, CRMDB_NAME) are not fully set.');
    throw new Error('Database configuration is incomplete.');
  }

  try {
    const credentials = await getSecret<DbCredentials>(CRMDB_SECRET_ARN, { transform: 'json' });
    if (!credentials || !credentials.username || !credentials.password) {
      console.error('DB username or password not found in the secret JSON.');
      throw new Error('DB credentials not found in secret JSON.');
    }

    console.log(`Attempting to connect to database ${CRMDB_NAME} at ${CRMDB_CLUSTER_ENDPOINT}`);
    connection = await mysql.createConnection({
      host: CRMDB_CLUSTER_ENDPOINT,
      port: 3306,
      database: CRMDB_NAME,
      user: credentials.username,
      password: credentials.password,
      ssl: {
        rejectUnauthorized: false,
      },
    });
    console.log('Successfully connected to database.');
    return connection;
  } catch (error) {
    console.error('Error connecting to database:', error);
    connection = undefined;
    throw error;
  }
}

/**
 * Dummy Lambda function for leadgen processing.
 *
 * @param event - The SQS event.
 * @param context - The Lambda context.
 */
export const handler: SQSHandler = async (event: SQSEvent, context: Context): Promise<void> => {
  console.log('Leadgen Processor Lambda invoked');
  console.log(`Function ARN: ${context.invokedFunctionArn}`);
  console.log(`Event received: ${JSON.stringify(event, null, 2)}`);

  for (const record of event.Records) {
    console.log(`Processing SQS message with ID: ${record.messageId}`);
    console.log(`Message body: ${record.body}`);
    // Add dummy processing logic here if needed
  }

  console.log('Finished processing event.');
  // According to SQSHandler type, it should return Promise<void> or Promise<SQSBatchResponse>
  // For simplicity, returning void and letting Lambda handle success.
  // If partial batch failure needs to be reported, SQSBatchResponse should be used.
  return Promise.resolve();
};
