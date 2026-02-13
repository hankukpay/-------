#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { SeyeAdminCognitoStack } from '../lib/seye-admin-cognito-stack';

const app = new cdk.App();
new SeyeAdminCognitoStack(app, 'SeyeAdminCognitoStack', {
  env: { account: '707393627504', region: 'ap-northeast-2' },
});
