#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { FacebookLeadgenProcessorStack } from '../lib/facebook-leadgen-processor-stack';

const app = new cdk.App();
new FacebookLeadgenProcessorStack(app, 'FacebookLeadgenProcessorStack', {
  certificateArn: 'arn:aws:acm:ap-northeast-2:707393627504:certificate/ae69196e-5fc8-4d28-a946-dc00ff05bc70',
  customDomainName: 'leads.crmmarketing.live',
  hostedZoneId: 'Z053652034BTC9R9WJPIW',
  hostedZoneName: 'crmmarketing.live',
  vpcId: 'vpc-05945a91fc8d5010f',
  applicationSecretName: 'lambda/FacebookLeadgenProcessor/ApplicationSecrets',
  seyedbSecretArn: 'arn:aws:secretsmanager:ap-northeast-2:707393627504:secret:rds!cluster-3e626efb-9283-42b0-9a03-399901b5d78b-lP0KUs',
  seyedbClusterEndpoint: 'seye-prod-rds.cluster-cbw81dlzhleu.ap-northeast-2.rds.amazonaws.com',
  seyedbName: 'crmmarketing',
  crmdbSecretArn: 'arn:aws:secretsmanager:ap-northeast-2:707393627504:secret:rds!cluster-d4e1c57e-b3a2-42a3-84ef-f4c3e61ab2fc-0AeaQn',
  crmdbClusterEndpoint: 'crmmarketing-prod-rds.cluster-cbw81dlzhleu.ap-northeast-2.rds.amazonaws.com',
  crmdbName: 'bitnami_wordpress',
  defaultSecurityGroupName: 'default',
  defaultEgressSecurityGroupName: 'seye-prod-default-egress-sg',
  peeringDBEgressSecurityGroupName: 'seye-prod-peering-db-egress-sg',
  env: { account: '707393627504', region: 'ap-northeast-2' },
});
