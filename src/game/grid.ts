export function toIndex(row: number, col: number, width: number): number {
  return row * width + col;
}

export function toCoord(index: number, width: number): { row: number; col: number } {
  return {
    row: Math.floor(index / width),
    col: index % width,
  };
}

export function neighbors(index: number, width: number, height: number): number[] {
  const { row, col } = toCoord(index, width);
  const result: number[] = [];

  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue; // Skip center cell
      const newRow = row + dr;
      const newCol = col + dc;
      if (newRow >= 0 && newRow < height && newCol >= 0 && newCol < width) {
        result.push(toIndex(newRow, newCol, width));
      }
    }
  }

  return result;
}
