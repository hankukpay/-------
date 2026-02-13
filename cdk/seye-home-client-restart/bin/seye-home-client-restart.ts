#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { SeyeHomeRestartStack } from '../lib/seye-home-restart-stack';

const app = new cdk.App();
new SeyeHomeRestartStack(app, 'SeyeHomeRestartStack', {
  env: { account: '707393627504', region: 'ap-northeast-2' },
});
