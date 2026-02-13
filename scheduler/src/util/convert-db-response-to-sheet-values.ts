export function convertDbResponseToSheetValues(
  resp: any[],
  excludeColumns?: string[],
) {
  let headers = Object.keys(resp[0]);
  if (excludeColumns) {
    headers = headers.filter((header) => !excludeColumns.includes(header));
  }
  const dataRows = resp.map((row) =>
    headers.map((header) => {
      const value = row[header];
      if (value === null || value === undefined) {
        return '';
      }
      if (Array.isArray(value)) {
        return value.join(',');
      }
      if (typeof value === 'number' || typeof value === 'boolean') {
        return value;
      }
      return String(value);
    }),
  );
  return [headers, ...dataRows];
}
