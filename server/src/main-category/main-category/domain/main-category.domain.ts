import { MainCategoryEntity } from '../../../schema';
import { MainCategoryTranslateDomain } from '../../translate/domain/main-category-translate.domain';

export class MainCategoryDomain {
  private constructor(
    public id: number,
    public seq: number,
    public translations: MainCategoryTranslateDomain[],
  ) {}

  static from(entity: MainCategoryEntity, translations: MainCategoryTranslateDomain[]): MainCategoryDomain {
    return new MainCategoryDomain(entity.id, entity.seq, translations);
  }
}
