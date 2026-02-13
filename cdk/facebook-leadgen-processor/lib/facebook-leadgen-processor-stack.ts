import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import * as path from 'node:path';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigwv2Integrations from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import * as apigwv2 from 'aws-cdk-lib/aws-apigatewayv2';
import * as certificatemanager from 'aws-cdk-lib/aws-certificatemanager';
import * as route53 from 'aws-cdk-lib/aws-route53';
import * as route53Targets from 'aws-cdk-lib/aws-route53-targets';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import { SubnetType } from 'aws-cdk-lib/aws-ec2';
import { SqsEventSource } from 'aws-cdk-lib/aws-lambda-event-sources';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as cwActions from 'aws-cdk-lib/aws-cloudwatch-actions';
import * as chatbot from 'aws-cdk-lib/aws-chatbot';
import * as iam from 'aws-cdk-lib/aws-iam';

export interface FacebookLeadgenProcessorStackProps extends cdk.StackProps {
  readonly customDomainName: string;
  readonly hostedZoneId: string;
  readonly hostedZoneName: string;
  readonly certificateArn: string;
  readonly vpcId: string;
  readonly applicationSecretName: string;
  readonly seyedbSecretArn: string;
  readonly seyedbClusterEndpoint: string;
  readonly seyedbName: string;
  readonly crmdbSecretArn: string;
  readonly crmdbClusterEndpoint: string;
  readonly crmdbName: string;
  readonly defaultSecurityGroupName: string;
  readonly defaultEgressSecurityGroupName: string;
  readonly peeringDBEgressSecurityGroupName: string;
}

export class FacebookLeadgenProcessorStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: FacebookLeadgenProcessorStackProps) {
    super(scope, id, props);

    cdk.Tags.of(this).add('Environment', 'prod');
    cdk.Tags.of(this).add('Service', 'crmmarketing');
    cdk.Tags.of(this).add('CostOwner', 'weavrcare');
    cdk.Tags.of(this).add('Team', 'marketing');

    const webhookEventsDlq = new sqs.Queue(this, 'WebhookEventsDLQ', {
      retentionPeriod: cdk.Duration.days(14),
    });

    const leadgenEventsDlq = new sqs.Queue(this, 'LeadgenEventsDLQ', {
      retentionPeriod: cdk.Duration.days(14),
    });

    const alarmsTopic = new sns.Topic(this, 'AlarmsTopic', {
      displayName: 'Alarms Topic for Leadgen Processor',
    });

    this._createDlqAlarm('WebhookEvents', webhookEventsDlq, alarmsTopic);
    this._createDlqAlarm('LeadgenEvents', leadgenEventsDlq, alarmsTopic);

    const chatbotRole = new iam.Role(this, 'ChatbotRole', {
      assumedBy: new iam.ServicePrincipal('chatbot.amazonaws.com'),
      inlinePolicies: {
        ChatbotCloudWatchAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              actions: [
                'cloudwatch:Describe*',
                'cloudwatch:Get*',
                'cloudwatch:List*',
              ],
              effect: iam.Effect.ALLOW,
              resources: ['*'],
            }),
          ],
        }),
      },
    });

    new chatbot.SlackChannelConfiguration(this, 'SlackChannelNotification', {
      slackChannelId: 'C080CGH9ZEH',
      slackWorkspaceId: 'T6CECCLHJ',
      slackChannelConfigurationName: 'LeadgenAlarms',
      notificationTopics: [alarmsTopic],
      role: chatbotRole,
      guardrailPolicies: [iam.ManagedPolicy.fromAwsManagedPolicyName('ReadOnlyAccess')],
    });

    const webhookEventsQueue = new sqs.Queue(this, 'WebhookEventsQueue', {
      visibilityTimeout: cdk.Duration.minutes(5),
      deadLetterQueue: {
        maxReceiveCount: 3,
        queue: webhookEventsDlq,
      },
    });

    const leadgenEventsQueue = new sqs.Queue(this, 'LeadgenEventsQueue', {
      visibilityTimeout: cdk.Duration.minutes(5),
      deadLetterQueue: {
        maxReceiveCount: 3,
        queue: leadgenEventsDlq,
      },
    });

    const applicationSecret = new secretsmanager.Secret(this, 'ApplicationSecretResource', {
      secretName: props.applicationSecretName,
      description: 'Store application secrets for a leadgen processor',
    });

    const vpc = ec2.Vpc.fromLookup(this, 'SeyeProdVpc', {
      vpcId: props.vpcId,
    });

    const webhookReceiverLambda = new NodejsFunction(this, 'WebhookReceiverLambda', {
      entry: path.join(__dirname, 'lambda', 'webhook-receiver.ts'),
      handler: 'handler',
      runtime: lambda.Runtime.NODEJS_22_X,
      environment: {
        WEBHOOK_EVENTS_QUEUE_URL: webhookEventsQueue.queueUrl,
        APPLICATION_SECRET_NAME: applicationSecret.secretName,
      },
      timeout: cdk.Duration.seconds(30),
      memorySize: 256,
      bundling: {
        minify: true,
        sourceMap: true,
      },
    });

    applicationSecret.grantRead(webhookReceiverLambda);
    webhookEventsQueue.grantSendMessages(webhookReceiverLambda);

    const httpLambdaIntegration = new apigwv2Integrations.HttpLambdaIntegration('WebhookReceiverIntegration', webhookReceiverLambda);

    const httpApi = new apigwv2.HttpApi(this, 'WebhookHttpApi', {
      apiName: 'Webhook Leadgen Service',
      description: 'Receives webhooks from Facebook, TikTok, Google, etc.',
    });

    httpApi.addRoutes({
      path: '/webhook/{source}',
      methods: [apigwv2.HttpMethod.GET, apigwv2.HttpMethod.POST],
      integration: httpLambdaIntegration,
    });

    const certificate = certificatemanager.Certificate.fromCertificateArn(this, 'CustomDomainCertificate', props.certificateArn);
    const hostedZone = route53.HostedZone.fromHostedZoneAttributes(this, 'HostedZone', {
      hostedZoneId: props.hostedZoneId,
      zoneName: props.hostedZoneName,
    });

    const apiDomainName = new apigwv2.DomainName(this, 'HttpApiCustomDomain', {
      domainName: props.customDomainName,
      certificate: certificate,
    });

    new apigwv2.ApiMapping(this, 'HttpApiCustomDomainMapping', {
      api: httpApi,
      domainName: apiDomainName,
    });

    new route53.ARecord(this, 'ApiDnsRecord', {
      zone: hostedZone,
      recordName: props.customDomainName,
      target: route53.RecordTarget.fromAlias(
        new route53Targets.ApiGatewayv2DomainProperties(
          apiDomainName.regionalDomainName,
          apiDomainName.regionalHostedZoneId,
        ),
      ),
    });

    const seyedbSecret = secretsmanager.Secret.fromSecretCompleteArn(this, 'SeyeProdRds', props.seyedbSecretArn);

    const securityGroups = [
      ec2.SecurityGroup.fromLookupByName(this, 'SeyeVpcDefaultSG', props.defaultSecurityGroupName, vpc),
      ec2.SecurityGroup.fromLookupByName(this, 'SeyeVpcDefaultEgressSg', props.defaultEgressSecurityGroupName, vpc),
      ec2.SecurityGroup.fromLookupByName(this, 'SeyeVpcPeeringDBEgressSg', props.peeringDBEgressSecurityGroupName, vpc),
    ];

    const eventProcessorLambda = new NodejsFunction(this, 'EventProcessorLambda', {
      entry: path.join(__dirname, 'lambda', 'event-processor.ts'),
      handler: 'handler',
      runtime: lambda.Runtime.NODEJS_22_X,
      timeout: cdk.Duration.minutes(2),
      memorySize: 256,
      environment: {
        LEADGEN_EVENTS_QUEUE_URL: leadgenEventsQueue.queueUrl,
        APPLICATION_SECRET_NAME: applicationSecret.secretName,
        SEYEDB_SECRET_ARN: seyedbSecret.secretArn,
        SEYEDB_CLUSTER_ENDPOINT: props.seyedbClusterEndpoint,
        SEYEDB_NAME: props.seyedbName,
      },
      vpc: vpc,
      vpcSubnets: { subnetType: SubnetType.PRIVATE_WITH_EGRESS },
      securityGroups: securityGroups,
      bundling: {
        minify: true,
        sourceMap: true,
      },
    });

    applicationSecret.grantRead(eventProcessorLambda);
    seyedbSecret.grantRead(eventProcessorLambda);
    leadgenEventsQueue.grantSendMessages(eventProcessorLambda);

    eventProcessorLambda.addEventSource(new SqsEventSource(webhookEventsQueue, {
      batchSize: 100,
      maxBatchingWindow: cdk.Duration.minutes(1),
      maxConcurrency: 5,
    }));

    const crmdbSecret = secretsmanager.Secret.fromSecretCompleteArn(this, 'CrmProdRds', props.crmdbSecretArn);

    const leadgenProcessorLambda = new NodejsFunction(this, 'LeadgenProcessorLambda', {
      entry: path.join(__dirname, 'lambda', 'leadgen-processor.ts'),
      handler: 'handler',
      runtime: lambda.Runtime.NODEJS_22_X,
      timeout: cdk.Duration.minutes(2),
      memorySize: 256,
      environment: {
        CRMDB_SECRET_ARN: crmdbSecret.secretArn,
        CRMDB_CLUSTER_ENDPOINT: props.crmdbClusterEndpoint,
        CRMDB_NAME: props.crmdbName,
      },
      vpc: vpc,
      vpcSubnets: { subnetType: SubnetType.PRIVATE_WITH_EGRESS },
      securityGroups: securityGroups,
      bundling: {
        minify: true,
        sourceMap: true,
      },
    });

    crmdbSecret.grantRead(leadgenProcessorLambda);

    leadgenProcessorLambda.addEventSource(new SqsEventSource(leadgenEventsQueue, {
      batchSize: 100,
      maxBatchingWindow: cdk.Duration.minutes(1),
      maxConcurrency: 5,
    }));

    new cdk.CfnOutput(this, 'WebhookApiEndpoint', {
      value: httpApi.url!,
      description: 'Default Endpoint URL for the Webhook HttpApi Gateway',
    });
    new cdk.CfnOutput(this, 'CustomDomainApiEndpoint', {
      value: `https://${apiDomainName.name}`,
      description: 'Custom Domain Endpoint URL for the API Gateway',
    });
    new cdk.CfnOutput(this, 'WebhookEventsQueueUrlOutput', {
      value: webhookEventsQueue.queueUrl,
      description: 'URL of the Webhook Events SQS Queue',
    });
    new cdk.CfnOutput(this, 'WebhookEventsDlqUrlOutput', {
      value: webhookEventsDlq.queueUrl,
      description: 'URL of the Webhook Events SQS Dead Letter Queue',
    });
    new cdk.CfnOutput(this, 'LeadgenLambdaSecretArnOutput', {
      value: applicationSecret.secretArn,
      description: 'ARN of the created Application Secret in Secrets Manager. Update its value manually.',
    });
  }

  private _createDlqAlarm(
    logicalIdPrefx: string,
    dlq: sqs.Queue,
    alarmsTopic: sns.ITopic,
  ): cloudwatch.Alarm {
    const alarm = new cloudwatch.Alarm(this, `${logicalIdPrefx}DLQAlarm`, {
      alarmName: `${logicalIdPrefx}DLQ_HasMessages`,
      alarmDescription: `Alarm when messages are present in the ${logicalIdPrefx}DLQ`,
      metric: dlq.metricApproximateNumberOfMessagesVisible({
        period: cdk.Duration.minutes(1),
        statistic: 'Sum',
      }),
      threshold: 0,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      evaluationPeriods: 1,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    });
    alarm.addAlarmAction(new cwActions.SnsAction(alarmsTopic));
    alarm.addOkAction(new cwActions.SnsAction(alarmsTopic));
    alarm.addInsufficientDataAction(new cwActions.SnsAction(alarmsTopic));
    return alarm;
  }
}
