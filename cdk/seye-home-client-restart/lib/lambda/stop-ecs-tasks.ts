import { ECS } from '@aws-sdk/client-ecs';

const ecs = new ECS();
export const clusterName = 'seye-prod-cluster';
const serviceNames = ['seye-home-client-prod', 'seye-open-webui'];

const restartService = async (cluster: string, service: string) => {
  console.log(`Restarting service ${service}`);

  await ecs.updateService({
    cluster: cluster,
    service: service,
    forceNewDeployment: true
  })

  console.log(`Forced new deployment for service ${service}`);
};

export const handler = async () => {
  console.log('Restarting services');

  for (const serviceName of serviceNames) {
    await restartService(clusterName, serviceName);
  }

  console.log('All services restarted');
};
