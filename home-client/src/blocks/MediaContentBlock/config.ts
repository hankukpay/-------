import type { Block } from 'payload';

const aspectRatioOptions = [
  { label: '자동', value: 'auto' },
  { label: '1 : 1', value: '1:1' },
  { label: '4 : 3', value: '4:3' },
  { label: '3 : 4', value: '3:4' },
  { label: '3 : 2', value: '3:2' },
  { label: '2 : 3', value: '2:3' },
  { label: '16 : 9', value: '16:9' },
  { label: '9 : 16', value: '9:16' },
  { label: '21 : 9', value: '21:9' },
];

const objectFitOptions = [
  { label: 'Cover', value: 'cover' },
  { label: 'Contain', value: 'contain' },
];

const boxVariantOptions = [
  { label: '플랫', value: 'plain' },
  { label: '아웃라인', value: 'outline' },
];

const boxShadowOptions = [
  { label: '없음', value: 'none' },
  { label: '작게', value: 'sm' },
  { label: '기본', value: 'md' },
  { label: '크게', value: 'lg' },
];

const flexDirectionOptions = [
  { label: '가로', value: 'row' },
  { label: '세로', value: 'column' },
];

const flexJustifyOptions = [
  { label: '시작', value: 'start' },
  { label: '중앙', value: 'center' },
  { label: '끝', value: 'end' },
  { label: '균등 분배', value: 'between' },
  { label: '여유 분배', value: 'around' },
];

const flexAlignOptions = [
  { label: '시작', value: 'start' },
  { label: '중앙', value: 'center' },
  { label: '끝', value: 'end' },
  { label: '늘이기', value: 'stretch' },
];

const flexWrapOptions = [
  { label: '여러 줄', value: 'wrap' },
  { label: '한 줄', value: 'nowrap' },
];

export const MediaContentBlock: Block = {
  slug: 'media-content',
  labels: {
    singular: 'Media Content',
    plural: 'Media Contents',
  },
  fields: [
    {
      name: 'mediaItems',
      label: '이미지 목록',
      type: 'array',
      minRows: 1,
      labels: {
        singular: '이미지',
        plural: '이미지',
      },
      fields: [
        {
          name: 'image',
          label: '이미지',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          type: 'row',
          fields: [
            {
              name: 'width',
              label: '모바일 너비 (%)',
              type: 'number',
              min: 10,
              max: 100,
              admin: {
                width: '50%',
                description: '모바일 기준 각 이미지가 flex 레이아웃에서 차지할 백분율입니다.',
              },
            },
            {
              name: 'widthMd',
              label: '데스크탑 너비 (%)',
              type: 'number',
              min: 10,
              max: 100,
              admin: {
                width: '50%',
                description: '미입력 시 모바일 너비 설정과 동일하게 적용됩니다.',
              },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'aspectRatio',
              label: 'Aspect Ratio',
              type: 'select',
              options: aspectRatioOptions,
              defaultValue: 'auto',
              admin: {
                width: '50%',
                isClearable: true,
              },
            },
            {
              name: 'objectFit',
              label: 'Object Fit',
              type: 'select',
              options: objectFitOptions,
              defaultValue: 'cover',
              admin: {
                width: '50%',
              },
            },
          ],
        },
        {
          name: 'interaction',
          label: '인터랙션',
          type: 'radio',
          defaultValue: 'none',
          options: [
            { label: '사용 안 함', value: 'none' },
            { label: '링크 이동', value: 'link' },
            { label: '로그인 요구', value: 'login' },
          ],
          admin: {
            layout: 'horizontal',
          },
        },
        {
          name: 'link',
          label: '링크 설정',
          type: 'group',
          admin: {
            description: '이미지를 클릭 가능한 CTA로 노출합니다.',
            condition: (_data, siblingData) => siblingData?.interaction === 'link',
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'type',
                  label: '링크 타입',
                  type: 'radio',
                  defaultValue: 'reference',
                  options: [
                    { label: '내부 문서', value: 'reference' },
                    { label: '외부 URL', value: 'custom' },
                  ],
                  admin: {
                    layout: 'horizontal',
                  },
                },
                {
                  name: 'newTab',
                  label: '새 창',
                  type: 'checkbox',
                  defaultValue: false,
                  admin: {
                    width: '33%',
                  },
                },
              ],
            },
            {
              name: 'reference',
              label: '연결 문서',
              type: 'relationship',
              relationTo: ['pages', 'posts'],
              admin: {
                condition: (_data, siblingData) => siblingData?.type === 'reference',
              },
            },
            {
              name: 'url',
              label: '외부 URL',
              type: 'text',
              admin: {
                condition: (_data, siblingData) => siblingData?.type === 'custom',
                placeholder: 'https://example.com',
              },
            },
            {
              name: 'label',
              label: 'CTA 문구',
              type: 'text',
              admin: {
                placeholder: '예: 자세히 보기',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'layout',
      label: '레이아웃 설정',
      type: 'group',
      fields: [
        {
          name: 'mode',
          label: '표시 방식',
          type: 'radio',
          defaultValue: 'flex',
          required: true,
          admin: {
            layout: 'horizontal',
          },
          options: [
            { label: 'Flex 컨테이너', value: 'flex' },
            { label: 'Float (텍스트 감싸기)', value: 'float' },
          ],
        },
        {
          name: 'gap',
          label: '간격 (px)',
          type: 'number',
          defaultValue: 16,
          min: 0,
          max: 128,
        },
        {
          name: 'flex',
          label: 'Flex 옵션',
          type: 'group',
          admin: {
            condition: (_data, siblingData) => (siblingData?.mode ?? 'flex') === 'flex',
          },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'direction',
                  label: '방향',
                  type: 'select',
                  defaultValue: 'row',
                  options: flexDirectionOptions,
                  admin: {
                    width: '50%',
                  },
                },
                {
                  name: 'directionMd',
                  label: '방향 (데스크탑)',
                  type: 'select',
                  options: flexDirectionOptions,
                  admin: {
                    width: '50%',
                    description: '미입력 시 모바일 설정과 동일하게 적용됩니다.',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'justify',
                  label: '주축 정렬',
                  type: 'select',
                  defaultValue: 'center',
                  options: flexJustifyOptions,
                  admin: {
                    width: '50%',
                  },
                },
                {
                  name: 'justifyMd',
                  label: '주축 정렬 (데스크탑)',
                  type: 'select',
                  options: flexJustifyOptions,
                  admin: {
                    width: '50%',
                    description: '미입력 시 모바일 설정과 동일하게 적용됩니다.',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'align',
                  label: '교차축 정렬',
                  type: 'select',
                  defaultValue: 'center',
                  options: flexAlignOptions,
                  admin: {
                    width: '50%',
                  },
                },
                {
                  name: 'alignMd',
                  label: '교차축 정렬 (데스크탑)',
                  type: 'select',
                  options: flexAlignOptions,
                  admin: {
                    width: '50%',
                    description: '미입력 시 모바일 설정과 동일하게 적용됩니다.',
                  },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'wrap',
                  label: '줄바꿈',
                  type: 'select',
                  defaultValue: 'nowrap',
                  options: flexWrapOptions,
                  admin: {
                    width: '50%',
                  },
                },
                {
                  name: 'wrapMd',
                  label: '줄바꿈 (데스크탑)',
                  type: 'select',
                  options: flexWrapOptions,
                  admin: {
                    width: '50%',
                    description: '미입력 시 모바일 설정과 동일하게 적용됩니다.',
                  },
                },
              ],
            },
          ],
        },
        {
          name: 'float',
          label: 'Float 옵션',
          type: 'group',
          admin: {
            condition: (_data, siblingData) => siblingData?.mode === 'float',
          },
          fields: [
            {
              name: 'position',
              label: '정렬 위치',
              type: 'radio',
              defaultValue: 'left',
              admin: {
                layout: 'horizontal',
              },
              options: [
                { label: '왼쪽', value: 'left' },
                { label: '오른쪽', value: 'right' },
              ],
            },
            {
              name: 'maxWidth',
              label: '최대 폭 (%)',
              type: 'number',
              min: 20,
              max: 100,
              defaultValue: 60,
              admin: {
                description: '텍스트와 함께 배치될 때 허용할 최대 가로 폭입니다.',
              },
            },
            {
              name: 'stackDirection',
              label: '이미지 정렬',
              type: 'select',
              defaultValue: 'column',
              options: [
                { label: '세로 배치', value: 'column' },
                { label: '가로 배치', value: 'row' },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'boxStyle',
      label: '박스 스타일',
      type: 'group',
      admin: {
        description: '각 이미지의 배경, 테두리, 그림자를 제어합니다.',
      },
      fields: [
        {
          name: 'variant',
          label: '스타일 유형',
          type: 'radio',
          options: boxVariantOptions,
          defaultValue: 'plain',
        },
        {
          name: 'shadow',
          label: '그림자',
          type: 'select',
          options: boxShadowOptions,
          defaultValue: 'none',
        },
        {
          name: 'borderRadius',
          label: '모서리 반경 (px)',
          type: 'number',
          min: 0,
          max: 64,
          defaultValue: 24,
        },
        {
          name: 'borderColor',
          label: '테두리 색상 (선택)',
          type: 'text',
          defaultValue: 'black',
          admin: {
            placeholder: '#e4e4e7',
            condition: (_data, siblingData) => siblingData?.variant === 'outline',
          },
        },
        {
          name: 'borderWidth',
          label: '테두리 두께 (px)',
          type: 'number',
          min: 0,
          max: 64,
          defaultValue: 4,
          admin: {
            condition: (_data, siblingData) => siblingData?.variant === 'outline',
          },
        },
      ],
    },
  ],
};
