import { Lang } from './types';

export interface UiStrings {
  brandName: string;
  tagline: string;
  basics: string;
  lessonsHeading: string;
  comingSoon: string;
  tabs: {
    overview: string;
    pinout: string;
    example: string;
    specs: string;
  };
  tryItYourself: string;
  serialMonitor: string;
  running: string;
  compiling: string;
  idle: string;
  run: string;
  stop: string;
  copy: string;
  copied: string;
  fullscreen: string;
  exitFullscreen: string;
  pinoutCols: {
    pin: string;
    connects: string;
    does: string;
  };
  schematic: string;
  rail: {
    home: string;
    lessons: string;
    components: string;
    guide: string;
    settings: string;
    language: string;
    expand: string;
    collapse: string;
  };
  toolbar: {
    rotateLeft: string;
    rotateRight: string;
    zoomOut: string;
    zoomIn: string;
    toggleCallouts: string;
    toggleLiveSignals: string;
    toggleSchematic: string;
    resetView: string;
  };
  controls: {
    obstacle: string;
    distance: string;
    driveBackForth: string;
    zoomToIt: string;
    holdMode: string;
    toggleMode: string;
    rgbMixer: string;
    pressButtonHint: string;
  };
  settingsModal: {
    title: string;
    soundOutput: string;
    showCallouts: string;
    liveOverlay: string;
    resetProgress: string;
    resetDone: string;
  };
}

export const UI_STRINGS: Record<Lang, UiStrings> = {
  en: {
    brandName: 'CIRCUITLAB',
    tagline: 'EXPLORE · UNDERSTAND · BUILD',
    basics: 'BASICS',
    lessonsHeading: 'LESSONS',
    comingSoon: 'Coming soon',
    tabs: {
      overview: 'OVERVIEW',
      pinout: 'PINOUT',
      example: 'EXAMPLE',
      specs: 'SPECIFICATIONS',
    },
    tryItYourself: 'TRY IT YOURSELF',
    serialMonitor: 'SERIAL MONITOR',
    running: 'RUNNING',
    compiling: 'UPLOADING',
    idle: 'STOPPED',
    run: 'Run sketch',
    stop: 'Stop sketch',
    copy: 'Copy code',
    copied: 'Copied',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit fullscreen',
    pinoutCols: {
      pin: 'PIN',
      connects: 'CONNECTS TO',
      does: 'WHAT IT DOES',
    },
    schematic: 'SCHEMATIC',
    rail: {
      home: 'Home',
      lessons: 'Lessons',
      components: 'Components',
      guide: 'Quick Guide',
      settings: 'Settings',
      language: 'Language',
      expand: 'Expand menu',
      collapse: 'Collapse menu',
    },
    toolbar: {
      rotateLeft: 'Rotate view left (90°)',
      rotateRight: 'Rotate view right (90°)',
      zoomOut: 'Zoom out',
      zoomIn: 'Zoom in',
      toggleCallouts: 'Show or hide callout cards',
      toggleLiveSignals: 'Toggle live wire signals',
      toggleSchematic: 'Show circuit schematic',
      resetView: 'Reset camera',
    },
    controls: {
      obstacle: 'OBSTACLE',
      distance: 'DISTANCE',
      driveBackForth: 'Drive back and forth while running',
      zoomToIt: 'ZOOM TO IT',
      holdMode: 'Hold',
      toggleMode: 'Toggle',
      rgbMixer: 'RGB MIXER',
      pressButtonHint: 'Hold the button to play a tone',
    },
    settingsModal: {
      title: 'Workbench Settings',
      soundOutput: 'Buzzer Audio Output',
      showCallouts: 'Show Callout Labels',
      liveOverlay: 'Live Signal Wire Overlay',
      resetProgress: 'Reset Completed Lessons',
      resetDone: 'Progress cleared',
    },
  },
  bn: {
    brandName: 'সার্কিটল্যাব',
    tagline: 'অন্বেষণ · বোঝাপড়া · নির্মাণ',
    basics: 'মৌলিক পাঠ',
    lessonsHeading: 'পাঠসমূহ',
    comingSoon: 'শীঘ্রই আসছে',
    tabs: {
      overview: 'সংক্ষিপ্তসার',
      pinout: 'পিনআউট',
      example: 'উদাহরণ',
      specs: 'বিবরণ',
    },
    tryItYourself: 'নিজে চেষ্টা করুন',
    serialMonitor: 'সিরিয়াল মনিটর',
    running: 'চলছে',
    compiling: 'আপলোড হচ্ছে',
    idle: 'বন্ধ',
    run: 'কোড চালান',
    stop: 'বন্ধ করুন',
    copy: 'কপি করুন',
    copied: 'কপি হয়েছে',
    fullscreen: 'পূর্ণ স্ক্রিন',
    exitFullscreen: 'সাধারণ স্ক্রিন',
    pinoutCols: {
      pin: 'পিন',
      connects: 'সংযোগ',
      does: 'কাজ',
    },
    schematic: 'সার্কিট ডায়াগ্রাম',
    rail: {
      home: 'হোম',
      lessons: 'পাঠ তালিকা',
      components: 'যন্ত্রাংশ',
      guide: 'সহায়িকা',
      settings: 'সেটিংস',
      language: 'ভাষা',
      expand: 'মেনু বড় করুন',
      collapse: 'মেনু ছোট করুন',
    },
    toolbar: {
      rotateLeft: 'বামে ঘোরান (৯০°)',
      rotateRight: 'ডানে ঘোরান (৯০°)',
      zoomOut: 'জুম আউট',
      zoomIn: 'জুম ইন',
      toggleCallouts: 'লেবেল দেখান বা লুকান',
      toggleLiveSignals: 'লাইভ সিগন্যাল চালু/বন্ধ',
      toggleSchematic: 'সার্কিট ডায়াগ্রাম দেখান',
      resetView: 'ভিউ রিসেট করুন',
    },
    controls: {
      obstacle: 'বাধা',
      distance: 'দূরত্ব',
      driveBackForth: 'চলার সময় আগে-পিছে চালান',
      zoomToIt: 'জুম করুন',
      holdMode: 'চেপে ধরুন',
      toggleMode: 'টগল',
      rgbMixer: 'রঙ মিশ্রণ',
      pressButtonHint: 'শব্দ বাজাতে বাটন চেপে ধরুন',
    },
    settingsModal: {
      title: 'ওয়ার্কবেঞ্চ সেটিংস',
      soundOutput: 'বাজার অডিও আউটপুট',
      showCallouts: 'কলআউট কার্ড দেখান',
      liveOverlay: 'লাইভ তারের সিগন্যাল',
      resetProgress: 'অগ্রগতি রিসেট করুন',
      resetDone: 'অগ্রগতি মুছে ফেলা হয়েছে',
    },
  },
};
