import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { Rule, Schedule } from 'aws-cdk-lib/aws-events';
import { LambdaFunction } from 'aws-cdk-lib/aws-events-targets';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import * as path from 'node:path';
import { clusterName } from './lambda/stop-ecs-tasks';

export class SeyeHomeRestartStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    cdk.Tags.of(this).add('Environment', 'prod');
    cdk.Tags.of(this).add('Service', 'seye');
    cdk.Tags.of(this).add('CostOwner', 'seye');
    cdk.Tags.of(this).add('Team', 'seye');

    const stopEcsFn = new NodejsFunction(this, 'StopEcsTasks', {
      entry: path.join(__dirname, 'lambda', 'stop-ecs-tasks.ts'),
      runtime: cdk.aws_lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      architecture: lambda.Architecture.ARM_64,
      timeout: cdk.Duration.seconds(900),
    });

    stopEcsFn.addToRolePolicy(
      new cdk.aws_iam.PolicyStatement({
        actions: ['ecs:UpdateService'],
        resources: [
          `arn:aws:ecs:${cdk.Stack.of(this).region}:${cdk.Stack.of(this).account}:service/${clusterName}/*`,
        ],
      }),
    );

    const dailyRule = new Rule(this, 'DailyRule', {
      schedule: Schedule.cron({
        minute: '0',
        hour: '18', // KST 03:00 AM
      }),
    });

    dailyRule.addTarget(new LambdaFunction(stopEcsFn));
  }
}
