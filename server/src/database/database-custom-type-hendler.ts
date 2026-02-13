// https://github.com/porsager/postgres?tab=readme-ov-file#numbers-bigint-numeric

export const numericHandler = {
  to: 1700,
  from: [1700],
  //Function that transform values before sending them to the db.
  serialize: (value: number) => value.toString(),
  // Function that transforms values coming from the db.
  parse: (value: string) => parseFloat(value),
};

export const bigIntHandler = {
  to: 20,
  from: [20],
  // 값을 DB로 보내기 전에 변환하는 기능입니다.
  serialize: (value: bigint) => value.toString(),
  // DB 에서 오는 값을 변환하는 함수
  parse: (value: string) => BigInt(value),
};

export function enumToPgEnum(myEnum: any): [string, ...string[]] {
  return Object.values(myEnum).map((value: any) => `${value}`) as [string, ...string[]];
}
