import * as cdk from 'aws-cdk-lib';
import { aws_cognito, Duration } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { AccountRecovery, FeaturePlan, Mfa, ProviderAttribute, SigningAlgorithm } from 'aws-cdk-lib/aws-cognito';
import * as fs from 'node:fs';

// 설정 값 중앙화
interface UserPoolConfig {
  poolName: string;
  domainPrefix: string;
  clientName: string;
  callbackUrls: string[];
  enableSaml: boolean;
  enableCognitoSelfAuth: boolean;
  refreshTokenValidityDays?: number;
}

export class SeyeAdminCognitoStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // 설정 정의
    const configs: UserPoolConfig[] = [
      {
        poolName: 'SeyeAdminUserPool',
        domainPrefix: 'seye-admin',
        clientName: 'SeyeAdminClient',
        callbackUrls: [
          'https://admin.seyeclinic.com/oauth2/idpresponse',
          'https://chat.seyeclinic.com/oauth2/idpresponse',
          'https://seyeclinic.com/oauth2/idpresponse',
        ],
        enableSaml: true,
        enableCognitoSelfAuth: false,
        refreshTokenValidityDays: 1,
      },
      {
        poolName: 'SystemAdminUserPool',
        domainPrefix: 'system-admin',
        clientName: 'SystemAdminClient',
        callbackUrls: [
          'https://dg.seyeclinic.com/oauth2/idpresponse',
        ],
        enableSaml: true,
        enableCognitoSelfAuth: false,
        refreshTokenValidityDays: 1,
      },
    ];

    cdk.Tags.of(this).add('Environment', 'prod');
    cdk.Tags.of(this).add('Service', 'seye');
    cdk.Tags.of(this).add('CostOwner', 'seye');
    cdk.Tags.of(this).add('Team', 'seye');

    // 각 설정에 대해 UserPool 생성
    configs.forEach(config => {
      this.createUserPoolWithSamlProvider(config);
    });
  }

  private createUserPoolWithSamlProvider(config: UserPoolConfig) {
    const useSaml = config.enableSaml;
    const useCognitoSelfAuth = config.enableCognitoSelfAuth;

    if (!useSaml && !useCognitoSelfAuth) {
      throw new Error(`UserPool ${config.poolName} must have at least one authentication mehtod enabled (SAML or Cognito Self Auth).`);
    }

    // UserPool 생성
    const userPool = new aws_cognito.UserPool(this, config.poolName, {
      userPoolName: config.poolName,
      selfSignUpEnabled: false,
      accountRecovery: AccountRecovery.NONE,
      signInAliases: useCognitoSelfAuth ? { email: true } : undefined,
      standardAttributes: {
        email: { required: true, mutable: true },
        familyName: { required: true, mutable: true },
        givenName: { required: true, mutable: true },
      },
      featurePlan: FeaturePlan.ESSENTIALS,
      mfa: Mfa.OPTIONAL,
      mfaSecondFactor: { otp: true, sms: false, email: false },
      passwordPolicy: useCognitoSelfAuth ? {
        minLength: 16,
        requireLowercase: true,
        requireUppercase: true,
        requireDigits: true,
        requireSymbols: true,
        tempPasswordValidity: Duration.days(7),
      } : undefined,
    });

    // 도메인 설정
    new aws_cognito.CfnUserPoolDomain(userPool, 'CognitoDomain', {
      userPoolId: userPool.userPoolId,
      managedLoginVersion: 2,
      domain: config.domainPrefix,
    });

    // SAML 공급자 설정
    let samlProvider: aws_cognito.UserPoolIdentityProviderSaml | undefined = undefined;
    if (useSaml) {
      samlProvider = new aws_cognito.UserPoolIdentityProviderSaml(userPool, `GoogleSaml${config.poolName}`, {
        name: 'GoogleWorkspace',
        userPool: userPool,
        metadata: aws_cognito.UserPoolIdentityProviderSamlMetadata.file(
          fs.readFileSync('lib/GoogleIDPMetadata.xml').toString(),
        ),
        requestSigningAlgorithm: SigningAlgorithm.RSA_SHA256,
        idpInitiated: false,
        attributeMapping: {
          email: ProviderAttribute.other('http://schemas.xmlsoap.org/ws/2005/05/identity/claims/primaryEmail'),
          familyName: ProviderAttribute.other('http://schemas.xmlsoap.org/ws/2005/05/identity/claims/lastName'),
          givenName: ProviderAttribute.other('http://schemas.xmlsoap.org/ws/2005/05/identity/claims/firstName'),
        },
      });
    }

    const supportedIdentityProviders: aws_cognito.UserPoolClientIdentityProvider[] = [];
    if (useCognitoSelfAuth) {
      supportedIdentityProviders.push(aws_cognito.UserPoolClientIdentityProvider.COGNITO);
    }
    if (useSaml && samlProvider) {
      supportedIdentityProviders.push(aws_cognito.UserPoolClientIdentityProvider.custom(samlProvider.providerName));
    }

    const refreshTokenDuration = config.refreshTokenValidityDays
      ? Duration.days(config.refreshTokenValidityDays)
      : Duration.days(30);

    // 클라이언트 설정
    const client = userPool.addClient('Client', {
      userPoolClientName: config.clientName,
      generateSecret: true,
      oAuth: {
        flows: { authorizationCodeGrant: true },
        scopes: [
          aws_cognito.OAuthScope.OPENID,
          aws_cognito.OAuthScope.EMAIL,
          aws_cognito.OAuthScope.PHONE,
        ],
        callbackUrls: config.callbackUrls,
      },
      supportedIdentityProviders: supportedIdentityProviders,
      refreshTokenValidity: refreshTokenDuration,
      authFlows: useCognitoSelfAuth ? { userSrp: true } : undefined,
    });

    // 로그인 브랜딩 설정
    new aws_cognito.CfnManagedLoginBranding(userPool, 'ManagedLogin', {
      userPoolId: userPool.userPoolId,
      clientId: client.userPoolClientId,
      useCognitoProvidedValues: true,
    });

    return { userPool, client, provider: samlProvider };
  }
}
