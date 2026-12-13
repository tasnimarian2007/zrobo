import { Lesson, LessonCatalogItem } from '../types';
import { lesson01 } from './01-meet';
import { lesson02 } from './02-blink';
import { lesson03 } from './03-button';
import { lesson04 } from './04-knob';
import { lesson05 } from './05-rgb';
import { lesson07 } from './07-sonar';
import { lesson08 } from './08-sound';
import { lesson09 } from './09-piano';
import { lesson10 } from './10-motor';
import { lesson11 } from './11-heat';
import { lesson12 } from './12-servo';
import { lesson13 } from './13-wheel';
import { lesson14 } from './14-plant';
import { lesson15 } from './15-force';
import { lesson16 } from './16-project';

export const LESSONS_BY_ID: Record<number, Lesson> = {
  1: lesson01,
  2: lesson02,
  3: lesson03,
  4: lesson04,
  5: lesson05,
  7: lesson07,
  8: lesson08,
  9: lesson09,
  10: lesson10,
  11: lesson11,
  12: lesson12,
  13: lesson13,
  14: lesson14,
  15: lesson15,
  16: lesson16,
};

export const AVAILABLE_LESSON_IDS = [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];

export const LESSON_CATALOG: LessonCatalogItem[] = [
  { id: 1, title: '1. MEET THE BOARD', thumbKey: 'meet', available: true },
  { id: 2, title: '2. BLINK AN LED', thumbKey: 'blink', available: true },
  { id: 3, title: '3. PUSH A BUTTON', thumbKey: 'button', available: true },
  { id: 4, title: '4. TURN A KNOB', thumbKey: 'knob', available: true },
  { id: 5, title: '5. MIX COLOURS', thumbKey: 'rgb', available: true },
  { id: 6, title: '6. READ LIGHT', thumbKey: 'light', available: false },
  { id: 7, title: '7. READ A SENSOR', thumbKey: 'sonar', available: true },
  { id: 8, title: '8. MAKE A SOUND', thumbKey: 'sound', available: true },
  { id: 9, title: '9. MINI PIANO', thumbKey: 'piano', available: true },
  { id: 10, title: '10. CONTROL A MOTOR', thumbKey: 'motor', available: true },
  { id: 11, title: '11. SENSE HEAT', thumbKey: 'heat', available: true },
  { id: 12, title: '12. SWEEP A SERVO', thumbKey: 'servo', available: true },
  { id: 13, title: '13. SPIN THE WHEEL', thumbKey: 'wheel', available: true },
  { id: 14, title: '14. SMART PLANT', thumbKey: 'plant', available: true },
  { id: 15, title: '15. FEEL THE FORCE', thumbKey: 'force', available: true },
  { id: 16, title: '16. BUILD A PROJECT', thumbKey: 'project', available: true },
];
