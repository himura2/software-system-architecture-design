export function isValidTimeRange(startAt: Date, endAt: Date): boolean {
  return Number.isFinite(startAt.getTime())
    && Number.isFinite(endAt.getTime())
    && startAt.getTime() < endAt.getTime();
}
