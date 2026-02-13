import tracer from 'dd-trace';
// tracer
tracer
  .init({
    service: 'seye-server',
    env: process.env.ENVIRONMENT,
    runtimeMetrics: true,
    logInjection: true,
    profiling: false,
  })
  .use('express', {
    blocklist: ['/v1/healthcheck'],
  });
export default tracer;
