// The working day the hero's demo plays. The page draws its first frame from
// this when it is built, and the script carries on from there. Times are in
// minutes since midnight.

export type Posture = "sit" | "stand" | "away";

export interface Piece {
  posture: Posture;
  start: number;
  end: number;
}

// The app's defaults on an IDÅSEN. A height counts as standing from halfway
// between Sit and Stand, as in the app.
export const MIN = 62;
export const MAX = 127;
export const SIT = 74;
export const STAND = 114.5;
export const STANDING_FROM = (SIT + STAND) / 2;

// The Posture Coach's recommended intervals.
export const GOAL = { sit: 45, stand: 15 };

// The minutes to stand in a day: the standing goal.
export const STANDING_GOAL = 90;

const at = (hour: number, minute = 0) => hour * 60 + minute;

export const DAY_START = at(9);
export const DAY_END = at(18);
export const LUNCH = { start: at(12, 30), end: at(13, 15) };

/** Where the demo opens: a day well under way, with the next move close. */
export const OPENING: Piece[] = [
  { posture: "sit", start: at(9), end: at(9, 45) },
  { posture: "stand", start: at(9, 45), end: at(10) },
  { posture: "sit", start: at(10), end: at(10, 45) },
  { posture: "stand", start: at(10, 45), end: at(11) },
  { posture: "sit", start: at(11), end: at(11, 45) },
  { posture: "stand", start: at(11, 45), end: at(12) },
  { posture: "sit", start: at(12), end: LUNCH.start },
  { posture: "away", start: LUNCH.start, end: LUNCH.end },
  { posture: "sit", start: LUNCH.end, end: at(13, 30) },
  { posture: "stand", start: at(13, 30), end: at(13, 45) },
  { posture: "sit", start: at(13, 45), end: at(14, 30) },
  { posture: "stand", start: at(14, 30), end: at(14, 45) },
  { posture: "sit", start: at(14, 45), end: at(15, 16) },
];

export function total(pieces: Piece[], posture: Posture): number {
  return pieces
    .filter((piece) => piece.posture === posture)
    .reduce((sum, piece) => sum + piece.end - piece.start, 0);
}

/** The minutes the coach counts in a posture. Time away is left out of them. */
export function counted(pieces: Piece[], posture: Posture): number {
  let minutes = 0;
  for (const piece of pieces.toReversed()) {
    if (piece.posture === "away") continue;
    if (piece.posture !== posture) break;
    minutes += piece.end - piece.start;
  }
  return minutes;
}

/** "45 min", "1 hr, 15 min", as the app writes a length of time. */
export function duration(minutes: number): string {
  // A step can land a hair before a whole minute.
  const whole = Math.floor(minutes + 0.001);
  const hours = Math.floor(whole / 60);
  const rest = whole % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} hr, ${rest} min` : `${hours} hr`;
}

/** "45m", "1h 15m", "2h", as the standing goal writes a length of time. */
export function shortDuration(minutes: number): string {
  const whole = Math.floor(minutes + 0.001);
  const hours = Math.floor(whole / 60);
  const rest = whole % 60;
  if (!hours) return `${rest}m`;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

/** What the standing goal says, and the share of it reached, 0 to 1. */
export function standingGoal(stood: number) {
  const minutes = Math.floor(stood + 0.001);
  const isReached = minutes >= STANDING_GOAL;
  const amount = `${shortDuration(minutes)} of ${shortDuration(STANDING_GOAL)}`;
  return {
    isReached,
    share: Math.min(1, minutes / STANDING_GOAL),
    title: isReached ? "Goal reached" : amount,
    detail: isReached ? amount : `${duration(STANDING_GOAL - minutes)} to go`,
  };
}

/** Where the timeline's pieces and hour labels go, in percent of its width. */
export function layOutBand(pieces: Piece[]) {
  const now = pieces[pieces.length - 1].end;
  const span = Math.max(now - DAY_START, 60);
  const x = (time: number) => ((time - DAY_START) / span) * 100;
  const hours = [];
  for (let hour = DAY_START; hour < DAY_END; hour += 180) {
    // An hour too close to "Now" gives way to it.
    if (hour < now && (hour === DAY_START || x(hour) < 80)) hours.push({ hour, left: x(hour) });
  }
  return {
    pieces: pieces.map(({ posture, start, end }) => ({
      posture,
      left: x(start),
      width: x(end) - x(start),
    })),
    hours,
    showsNow: x(now) > 25,
  };
}

// The room's light through the day: the wall from top to bottom, the sunlight
// on it, how strong that is, and how bright the lamp is.
const LIGHT = [
  { time: at(9), top: [111, 151, 181], bottom: [186, 208, 219], sun: [255, 244, 214], strength: 0.42, lamp: 0 },
  { time: at(12, 30), top: [122, 166, 190], bottom: [200, 219, 222], sun: [255, 255, 246], strength: 0.46, lamp: 0 },
  { time: at(15), top: [104, 143, 178], bottom: [214, 203, 188], sun: [255, 236, 196], strength: 0.5, lamp: 0 },
  { time: at(16, 45), top: [104, 98, 146], bottom: [232, 164, 124], sun: [255, 196, 128], strength: 0.5, lamp: 0.3 },
  { time: at(18), top: [24, 28, 58], bottom: [104, 70, 104], sun: [255, 140, 100], strength: 0.08, lamp: 1 },
];

export interface RoomLight {
  top: string;
  bottom: string;
  sun: string;
  strength: number;
  lamp: number;
  /** How far the sunlight has crossed the wall, 0 to 1. */
  crossed: number;
}

export function roomLight(time: number): RoomLight {
  const after = Math.max(1, LIGHT.findIndex((light) => light.time >= time));
  const from = LIGHT[after - 1];
  const to = LIGHT[after];
  const t = (time - from.time) / (to.time - from.time);
  const mix = (a: number, b: number) => a + (b - a) * t;
  const color = (a: number[], b: number[]) =>
    `rgb(${a.map((value, i) => Math.round(mix(value, b[i]))).join(" ")})`;
  return {
    top: color(from.top, to.top),
    bottom: color(from.bottom, to.bottom),
    sun: color(from.sun, to.sun),
    strength: mix(from.strength, to.strength),
    lamp: mix(from.lamp, to.lamp),
    crossed: (time - DAY_START) / (DAY_END - DAY_START),
  };
}
