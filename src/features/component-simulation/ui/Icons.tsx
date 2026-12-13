import React from 'react';
import {
  Activity,
  Car,
  CircuitBoard,
  Cpu,
  Disc,
  Fan,
  Flame,
  Gauge,
  Lightbulb,
  Palette,
  Plug,
  Radio,
  Scale,
  Sliders,
  Sprout,
  ToggleLeft,
  TrafficCone,
  Usb,
  Volume2,
  Zap,
} from 'lucide-react';
import { CalloutIcon } from '../data/types';

export const FeatureIcon: React.FC<{ name: CalloutIcon; className?: string }> = ({
  name,
  className = 'w-4 h-4',
}) => {
  switch (name) {
    case 'usb':
      return <Usb className={className} />;
    case 'chip':
      return <Cpu className={className} />;
    case 'pins':
      return <Sliders className={className} />;
    case 'power':
      return <Zap className={className} />;
    case 'plug':
      return <Plug className={className} />;
    case 'wave':
      return <Activity className={className} />;
    case 'led':
      return <Lightbulb className={className} />;
    case 'resistor':
      return <Activity className={className} />;
    case 'button':
      return <ToggleLeft className={className} />;
    case 'knob':
      return <Gauge className={className} />;
    case 'rgb':
      return <Palette className={className} />;
    case 'sonar':
      return <Radio className={className} />;
    case 'car':
      return <Car className={className} />;
    case 'sound':
      return <Volume2 className={className} />;
    case 'gnd':
      return <Disc className={className} />;
    case 'motor':
      return <Fan className={className} />;
    case 'heat':
      return <Flame className={className} />;
    case 'plant':
      return <Sprout className={className} />;
    case 'force':
      return <Scale className={className} />;
    case 'wheel':
      return <Disc className={className} />;
    case 'traffic':
      return <TrafficCone className={className} />;
    case 'board':
    default:
      return <CircuitBoard className={className} />;
  }
};
