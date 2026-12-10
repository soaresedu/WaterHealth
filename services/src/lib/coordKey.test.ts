import { buildCoordKey, parseCoordKey, roundCoord } from './coordKey.js';

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

assert(roundCoord(-15.123456789) === -15.123457, 'round lat');
assert(buildCoordKey(-15.123456, -47.987654) === '-15.123456,-47.987654', 'build key');
const parsed = parseCoordKey('-15.123456,-47.987654');
assert(parsed.lat === -15.123456 && parsed.lng === -47.987654, 'parse key');

console.log('coordKey tests OK');
