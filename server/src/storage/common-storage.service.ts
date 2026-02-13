import { Inject, Injectable } from '@nestjs/common';
import { COMMON_STORAGE_MODULE_OPTIONS } from './common-storage.module-definition';
import { GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { CommonStorageModuleOptions } from './common-storage.module-options';
import { StorageBucketEnum } from './common-storage.enum';
import { CommonStoragePutInput } from './domain/common-storage.domain';
import { ErrCommonStoragePutError } from './common-storage.error';
import * as E from 'fp-ts/Either';

/**
 * https://github.com/aws/aws-sdk-js-v3/tree/main/clients/client-s3
 */
@Injectable()
export class CommonStorageService {
  private readonly client: S3Client;

  constructor(@Inject(COMMON_STORAGE_MODULE_OPTIONS) private readonly options: CommonStorageModuleOptions) {
    this.client = new S3Client({ region: options.region, endpoint: options.endpoint });
  }

  async getObject(input: { Bucket: StorageBucketEnum; Key: string }): Promise<Buffer> {
    const command = new GetObjectCommand({
      Bucket: input.Bucket.valueOf(),
      Key: input.Key,
    });
    const response = await this.client.send(command);
    if (!response.Body) {
      throw new Error('response.Body is undefined'); // fixme
    }
    const transform = response.Body.transformToByteArray;
    const byte = await transform();
    return Buffer.from(byte);
  }

  async putObject(input: CommonStoragePutInput): Promise<E.Either<ErrCommonStoragePutError, string>> {
    try {
      const command = new PutObjectCommand({
        //ACL: input.acl,
        Body: input.body, // see \@smithy/types -> StreamingBlobPayloadInputTypes
        Bucket: input.bucket.valueOf(), // required
        Key: input.key, // required
        ContentDisposition: input.contentDisposition,
        ContentLength: input.body.length,
        ContentType: input.contentType,
      });
      const response = await this.client.send(command);
      if (response.$metadata.httpStatusCode === 200 && response.$metadata.requestId) {
        return E.right(response.$metadata.requestId);
      }
      return E.left(new ErrCommonStoragePutError(JSON.stringify(response)));
    } catch (e: any) {
      if (e instanceof Error) {
        return E.left(new ErrCommonStoragePutError(e.message));
      }
      return E.left(new ErrCommonStoragePutError('unknown error'));
    }
  }
}
