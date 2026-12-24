// The little room: a card, a round of light behind the pet, and a floor.
import { oval, rect, path } from './shapes.js';

export const W = 760, H = 280, GROUND = 232;
export const VIEW = [22, 12, 716, 262];                               // the part of the room that is in the picture

// [wall, light, floor] on a light page, then on a dark page
const ROOMS = {
  mint:   [['#E7F4EA', '#F6FBF4', '#CFE7D5'], ['#17261C', '#20352A', '#254031']],
  dusk:   [['#E6E5F9', '#F5F2FE', '#CFCDEE'], ['#1B1A33', '#282648', '#2F2D55']],
  night:  [['#DEE1F2', '#EEF0FA', '#C5CAE5'], ['#141828', '#1E2439', '#242B45']],
  sky:    [['#E3F0FB', '#F5FAFE', '#C8DEF2'], ['#142331', '#1D3244', '#233C52']],
  plum:   [['#F1E8FA', '#FAF5FE', '#DECDF0'], ['#241A30', '#342645', '#3E2E52']],
  rose:   [['#FCE8EA', '#FFF6F5', '#F5CFD4'], ['#2F1B20', '#43282F', '#503039']],
  sun:    [['#FFF3D6', '#FFFBEE', '#F7E0AC'], ['#2B2416', '#3E3420', '#4A3F27']],
  grey:   [['#ECEDF1', '#F8F8FA', '#D8DAE1'], ['#1E1F24', '#2A2C33', '#32353D']],
};

export const room = (name, dark) => ROOMS[name][dark ? 1 : 0];

export const backdrop = (name, dark, x = W / 2) => {
  const [wall, light, floor] = room(name, dark);
  return rect(0, 0, W, H, 0, wall) + oval(x, 150, 128, 128, light) + path(`M0 ${GROUND - 14}H${W}V${H}H0Z`, floor);
};
