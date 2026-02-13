'use client';
import React from 'react';

type InputErrorMessageProps = {
  children?: React.ReactNode;
};

export function InputErrorMessage(props: InputErrorMessageProps) {
  return <p className="pt-2 text-base text-red-566">{props.children}</p>;
}
