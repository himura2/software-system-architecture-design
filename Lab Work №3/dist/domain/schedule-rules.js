"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isValidTimeRange = isValidTimeRange;
function isValidTimeRange(startAt, endAt) {
    return Number.isFinite(startAt.getTime())
        && Number.isFinite(endAt.getTime())
        && startAt.getTime() < endAt.getTime();
}
