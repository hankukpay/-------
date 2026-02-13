export function cleanGoogleSheetData(data: any[][]) {
  const maxCols = data.reduce((max, row) => Math.max(max, row.length), 0);

  return data.map((row) => {
    const newRow = row.map((cell) => (cell ? cell.toString().trim() : ''));
    while (newRow.length < maxCols) {
      newRow.push('');
    }
    return newRow;
  });
}
