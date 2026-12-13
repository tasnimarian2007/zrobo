import { PinMap, SimInteractionState, WireSpec } from '../data/types';

export interface LiveWireTelemetry {
  active: boolean;
  label: string;
}

/**
 * Computes live wire overlay labels and animated flow state directly from the pin model.
 */
export function computeWireTelemetry(
  wire: WireSpec,
  pins: PinMap,
  interaction: SimInteractionState,
  isRunning: boolean
): LiveWireTelemetry {
  if (!isRunning) {
    return { active: false, label: '' };
  }

  switch (wire.signal) {
    case '5V':
      return { active: true, label: '5V' };
    case 'GND':
      return { active: false, label: 'GND' };

    case 'D2':
    case 'D3':
    case 'D4':
    case 'D5':
    case 'D13': {
      const hi = pins[wire.signal]?.digital === 1;
      return { active: hi, label: wire.labelOverride ?? (hi ? 'HIGH' : 'LOW') };
    }

    case 'D6': {
      const st = pins.D6;
      const duty = st?.pwm ?? (st?.digital ? 255 : 0);
      const pct = Math.round((duty / 255) * 100);
      return { active: duty > 4, label: duty > 4 ? `PWM ${pct}%` : 'LOW' };
    }

    case 'MOTOR': {
      const st = pins.D6;
      const duty = st?.pwm ?? (st?.digital ? 255 : 0);
      return { active: duty > 4, label: duty > 4 ? 'MOTOR' : 'OFF' };
    }

    case 'D8':
    case 'BELL': {
      const hz = pins.D8?.toneHz ?? 0;
      return {
        active: hz > 0,
        label: hz > 0 ? `${hz} HZ` : wire.signal === 'BELL' ? 'LOW' : 'SILENT',
      };
    }

    case 'D9':
    case 'D10':
    case 'D11': {
      const st = pins[wire.signal];
      const duty = st?.pwm ?? (st?.digital ? 255 : 0);
      const pct = Math.round((duty / 255) * 100);
      return { active: duty > 4, label: `PWM ${pct}%` };
    }

    case 'SERVO': {
      const ang = pins.D9?.servoAngle ?? 90;
      return { active: true, label: `${ang}°` };
    }

    case 'COIL_A':
      return { active: pins.D8?.digital === 1, label: 'COIL A' };
    case 'COIL_B':
      return { active: pins.D9?.digital === 1, label: 'COIL B' };
    case 'COIL_C':
      return { active: pins.D10?.digital === 1, label: 'COIL C' };
    case 'COIL_D':
      return { active: pins.D11?.digital === 1, label: 'COIL D' };

    case 'A0': {
      const raw = pins.A0?.analog ?? Math.round(interaction.potAngle * 1023);
      const volts = ((raw / 1023) * 5).toFixed(2);
      return { active: raw > 8, label: `${volts} V` };
    }

    case 'TEMP': {
      const raw = pins.A0?.analog ?? 0;
      return { active: raw > 10, label: `${Math.round(interaction.tempC)}°C` };
    }

    case 'MOIST': {
      const pct = Math.round(interaction.soilMoisturePct);
      return { active: pct > 10, label: `${pct}%` };
    }

    case 'FSR': {
      const raw = pins.A0?.analog ?? 0;
      return { active: raw > 15, label: `A0 = ${raw}` };
    }

    case 'TRIG':
      return { active: true, label: 'TRIG 10µS' };

    case 'ECHO': {
      const ms = ((interaction.obstacleDistanceCm * 58) / 1000).toFixed(1);
      return { active: true, label: `ECHO ${ms} MS` };
    }

    default:
      return { active: false, label: wire.labelOverride ?? '' };
  }
}
