import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
} from '@nestjs/common';
import { ConfigService, ConfigType } from '@nestjs/config';
import configuration from '../config/configuration';

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly apiSecret: string;

  constructor(
    @Inject()
    private readonly config: ConfigService<ConfigType<typeof configuration>>,
  ) {
    this.apiSecret = this.config.getOrThrow('server.apiSecret', {
      infer: true,
    });
  }

  canActivate(context: ExecutionContext): boolean {
    if (
      context.switchToHttp().getRequest().url === '/api/v1/healthcheck' ||
      context.switchToHttp().getRequest().url === '/api/v1/healthcheck/'
    ) {
      return true;
    }
    return (
      context.switchToHttp().getRequest().headers['x-api-secret'] ===
      this.apiSecret
    );
  }
}
