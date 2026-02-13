import { Options } from 'postgres';
import { GetSecretValueCommand, SecretsManagerClient } from '@aws-sdk/client-secrets-manager';

export interface DatabaseOptions extends Options<any> {
  environment: string;
}

export async function fetchDatabasePassword(secretArn: string): Promise<string> {
  const SECRETS_MANAGER_DB_PASSWORD_KEY = 'password';
  const client = new SecretsManagerClient({ region: 'ap-northeast-2' });
  const secret = await client.send(new GetSecretValueCommand({ SecretId: secretArn }));
  const password = secret.SecretString ? JSON.parse(secret.SecretString)?.[SECRETS_MANAGER_DB_PASSWORD_KEY] : undefined;
  if (!password) {
    throw new Error(`Database password not found in Secrets Manager, secretArn: ${secretArn}, key: ${SECRETS_MANAGER_DB_PASSWORD_KEY}`);
  }
  return password;
}
