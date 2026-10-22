export const RESERVED_FRAMES = [3, 7, 11, 15];
export function allocateFrames(
  size: number,
  mode: "contiguous" | "paging",
  occupied = RESERVED_FRAMES,
  total = 16,
): number[] | null {
  if (!Number.isInteger(size) || size < 1 || size > total) return null;
  const free = Array.from({ length: total }, (_, i) => i).filter(
    (i) => !occupied.includes(i),
  );
  if (mode === "paging")
    return free.length >= size ? free.slice(0, size) : null;
  for (let start = 0; start <= total - size; start++) {
    const run = Array.from({ length: size }, (_, i) => start + i);
    if (run.every((i) => !occupied.includes(i))) return run;
  }
  return null;
}
