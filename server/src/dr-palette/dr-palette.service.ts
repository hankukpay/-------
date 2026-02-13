import { Inject, Injectable } from '@nestjs/common';
import { DR_PALETTE_MODULE_OPTIONS } from './dr-plaette.module-definition';
import { HttpService } from '@nestjs/axios';
import { DrPaletteModuleOptions } from './dr-palette.module-options';
import { AxiosError, AxiosHeaders, AxiosResponse, Method } from 'axios';
import * as E from 'fp-ts/Either';
import { firstValueFrom } from 'rxjs';
import { ErrDrPaletteBadRequest, ErrDrPaletteInternalServer } from './dr-palette.error';
import { DrPaletteResponse } from './response/dr-palette.response';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class DrPaletteService {
  constructor(
    @Inject(DR_PALETTE_MODULE_OPTIONS)
    private readonly options: DrPaletteModuleOptions,
    private readonly config: ConfigService,
    private readonly httpService: HttpService,
  ) {}

  // Legacy code 유지
  async legacyRequest<D, T>(method: Method, url: string, data: D): Promise<E.Either<ErrDrPaletteBadRequest | ErrDrPaletteInternalServer, T>> {
    const req = this.httpService.request<DrPaletteResponse<T>>({
      method: method,
      headers: this.getHeaders(),
      baseURL: this.options.baseUrl,
      url: url,
      data: data,
    });

    try {
      const res = await firstValueFrom(req);
      if (this.isSuccessful(res)) {
        return E.right(res.data.body);
      }
      return E.left(
        new ErrDrPaletteBadRequest(`DrPalette request failed [Request] : ${JSON.stringify(data)} [Response] : ${JSON.stringify(res.data)}`),
      );
    } catch (e) {
      if (e instanceof Error) {
        return E.left(new ErrDrPaletteInternalServer(`DrPalette request failed [Request] : ${JSON.stringify(data)} [Error] : ${e.message}`));
      }
      return E.left(new ErrDrPaletteInternalServer('DrPalette : unknown error'));
    }
  }

  async request<D, T>(method: Method, url: string, data: D): Promise<E.Either<ErrDrPaletteBadRequest | ErrDrPaletteInternalServer, T>> {
    const req = this.httpService.request<T>({
      method: method,
      headers: this.getHeaders(),
      baseURL: this.options.baseUrl,
      url: url,
      data: data,
    });

    try {
      const res = await firstValueFrom(req);
      console.log(
        `DrPalette make appointment, status: ${res.status}, response: ${JSON.stringify(res.data)}, url: ${url}, method: ${method}, input: ${JSON.stringify(data)}`,
      );
      if (this.isSuccessful(res)) {
        return E.right(res.data);
      }
      return E.left(
        new ErrDrPaletteBadRequest(`DrPalette request failed [Request] : ${JSON.stringify(data)} [Response] : ${JSON.stringify(res.data)}`),
      );
    } catch (e) {
      if (e instanceof AxiosError) {
        console.log(
          `AxiosError: ${e.message}
           Status: ${e.response?.status}
           Response Data: ${JSON.stringify(e.response?.data)}
           URL: ${e.config?.url}
           Method: ${e.config?.method?.toUpperCase()}`,
        );
      }
      if (e instanceof Error) {
        console.log(
          `DrPalette make appointment, name: ${e.name} error: ${e.message}, url: ${url}, method: ${method}, input: ${JSON.stringify(data)}`,
        );
        return E.left(new ErrDrPaletteInternalServer(`DrPalette request failed [Request] : ${JSON.stringify(data)} [Error] : ${e.message}`));
      }
      console.log(`DrPalette make appointment, unknown error, url: ${url}, method: ${method}, input: ${JSON.stringify(data)}`);
      return E.left(new ErrDrPaletteInternalServer('DrPalette : unknown error'));
    }
  }

  private isSuccessful(response: AxiosResponse): boolean {
    return response.status >= 200 && response.status < 300;
  }

  private getHeaders(): AxiosHeaders {
    return new AxiosHeaders({ 'Content-Type': 'application/json', Authorization: `Bearer ${this.config.get('DR_PALETTE_PARTNER_TOKEN')}` });
  }
}
