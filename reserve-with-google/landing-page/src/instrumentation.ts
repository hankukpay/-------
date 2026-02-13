export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { tracer } = await import('dd-trace');
    tracer.init({
      runtimeMetrics: true,
      logInjection: true,
      profiling: false,
      service: 'medipass-booking',
      env: process.env.NODE_ENV,
    });
    tracer.use('next');
    tracer.use('http', {
      blocklist: ['/api/health'],
    });
    tracer.use('fetch', {
      validateStatus: function (status) {
        return (
          status < 400 || // Normal successful responses (1xx, 2xx, 3xx)
          status === 404 || // Not Found
          status === 401 || // Unauthorized
          status === 403 // Forbidden
        );
      },
    });
  }
}
