import { Check } from 'lucide-react';
import React from 'react';
import { Checkbox as AriaCheckbox, CheckboxProps, composeRenderProps } from 'react-aria-components';
import { tv } from 'tailwind-variants';

const checkboxStyles = tv({
  base: 'flex gap-2.5 items-center text-[16px]/[24px] font-medium transition',
});

const boxStyles = tv({
  base: 'w-6 h-6 shrink-0 flex items-center justify-center border-2 transition cursor-pointer',
  variants: {
    isSelected: {
      false: 'bg-white border-[#892BF4]',
      true: 'bg-[#892BF4] border-[#892BF4]',
    },
  },
});

const iconStyles = 'w-4 h-4 stroke-3 text-white';

export function Checkbox(props: CheckboxProps) {
  return (
    <AriaCheckbox {...props} className={composeRenderProps(props.className, (className, renderProps) => checkboxStyles({
      ...renderProps,
      className,
    }))}>
      {({ isSelected, ...renderProps }) => (
        <>
          <div className={boxStyles({ isSelected: isSelected, ...renderProps })}>
            {
              isSelected
                ? <Check aria-hidden className={iconStyles} />
                : null
            }
          </div>
          {props.children}
        </>
      )}
    </AriaCheckbox>
  );
}
