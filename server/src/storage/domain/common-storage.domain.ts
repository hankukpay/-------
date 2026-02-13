import { StorageBucketEnum } from '../common-storage.enum';
import { v4 as uuidv4 } from 'uuid';
import * as _ from 'lodash';

export interface CommonStoragePutInput {
  acl: 'private' | 'public-read' | 'public-read-write' | 'authenticated-read' | 'aws-exec-read' | 'bucket-owner-read' | 'bucket-owner-full-control';
  body: Buffer;
  bucket: StorageBucketEnum; // required
  contentDisposition: 'inline' | 'attachment';
  contentType?: string;
  key: string; // required
}

export class EventImagePutDomain implements CommonStoragePutInput {
  private constructor(
    public acl: 'public-read',
    public body: Buffer,
    public bucket: StorageBucketEnum.SEYE_PUBLIC_ASSETS,
    public contentDisposition: 'inline' | 'attachment',
    public contentType: string | undefined,
    public key: string,
  ) {}

  static from(file: Express.Multer.File): EventImagePutDomain {
    const ext = _.last(file.originalname.split('.'));
    return new EventImagePutDomain(
      'public-read',
      file.buffer,
      StorageBucketEnum.SEYE_PUBLIC_ASSETS,
      'inline',
      undefined,
      `event/${uuidv4()}${ext ? `.${ext}` : undefined}`,
    );
  }
}
