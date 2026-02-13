'use client';
import { SubCategory } from '@/app/component/module/sub-category';
import React, { useEffect, useRef } from 'react';
import { useStore } from '@/app/libs/store';
import { getSubCategoriesByMainCategoryId } from '@/app/libs/action/sub-category.actions';
import * as _ from 'lodash';

type SubCategoriesBlockProps = {
  mainCategories: MainCategoryModel[];
  initialMainCategoryId?: number;
  initialSubCategories?: SubCategoryProductsModel[];
};

export function SubCategoriesBlock(props: SubCategoriesBlockProps) {
  const selectedMainCategoryId = useStore((state) => state.selectedMainCategoryId);
  const setSelectedMainCategoryId = useStore((state) => state.setSelectedMainCategoryId);
  const subCategories = useStore((state) => state.subCategories);
  const setSubCategories = useStore((state) => state.setSubCategories);
  const requestIdRef = useRef(0);
  const hydratedInitialRef = useRef(false);

  useEffect(() => {
    hydratedInitialRef.current = false;
  }, [props.initialMainCategoryId]);

  useEffect(() => {
    if (
      !hydratedInitialRef.current &&
      typeof props.initialMainCategoryId === 'number' &&
      selectedMainCategoryId === props.initialMainCategoryId &&
      Array.isArray(props.initialSubCategories)
    ) {
      setSubCategories(props.initialSubCategories);
      hydratedInitialRef.current = true;
    }
  }, [props.initialMainCategoryId, props.initialSubCategories, selectedMainCategoryId, setSubCategories]);

  useEffect(() => {
    if (props.mainCategories.length === 0) {
      return;
    }

    if (_.isNil(selectedMainCategoryId)) {
      if (typeof props.initialMainCategoryId === 'number') {
        setSelectedMainCategoryId(props.initialMainCategoryId);
        return;
      }
      const fallbackId = props.mainCategories[1]?.id ?? props.mainCategories[0].id;
      setSelectedMainCategoryId(fallbackId);
      return;
    }

    if (
      typeof props.initialMainCategoryId === 'number' &&
      selectedMainCategoryId === props.initialMainCategoryId &&
      Array.isArray(props.initialSubCategories) &&
      !hydratedInitialRef.current
    ) {
      return;
    }

    const currentRequestId = ++requestIdRef.current;
    let ignore = false;

    const fetchSubCategories = async () => {
      const list = await getSubCategoriesByMainCategoryId(selectedMainCategoryId);
      if (!ignore && requestIdRef.current === currentRequestId) {
        setSubCategories(list);
      }
    };

    fetchSubCategories();

    return () => {
      ignore = true;
    };
  }, [
    props.initialMainCategoryId,
    props.initialSubCategories,
    props.mainCategories,
    selectedMainCategoryId,
    setSelectedMainCategoryId,
    setSubCategories,
  ]);

  const renderedSubCategories = subCategories.length > 0 ? subCategories : props.initialSubCategories ?? [];

  return (
    <div className="mx-auto grid place-items-center gap-y-5 pb-[80px]">
      {renderedSubCategories.map((subCategory, index) => {
        return <SubCategory key={index} category={subCategory} />;
      })}
    </div>
  );
}
