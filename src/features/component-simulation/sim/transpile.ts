export interface TranspileResult {
  ok: boolean;
  jsCode?: string;
  warnings?: string[];
  error?: string;
}

const KNOWN_HEADERS = new Set(['Servo.h', 'AccelStepper.h', 'Arduino.h']);

/**
 * Transpiles an expanded Arduino C/C++ subset into async JavaScript with:
 * - Library shims for <Servo.h> and <AccelStepper.h>
 * - Arrays (`int notes[] = {...}`), `for`, `while`, `if / else if / else`, `bool`, `const long`, `unsigned long`
 * - Per-line `__line(lineNumber)` instrumentation & live `__chip(id, defaultVal)` bindings
 */
export function transpileArduinoSketch(source: string): TranspileResult {
  if (/\b(class|struct|template|namespace|malloc|free|asm|__asm__)\b/.test(source)) {
    return {
      ok: false,
      error: 'Not supported in the simulator: classes, structs, pointers, or inline assembly cannot run here.',
    };
  }

  const rawLines = source.split('\n');
  const outLines: string[] = [];
  const warnings: string[] = [];
  let braceDepth = 0;

  for (let idx = 0; idx < rawLines.length; idx++) {
    const lineNo = idx + 1;
    const line = rawLines[idx];

    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('//')) {
      outLines.push(line);
      continue;
    }

    // Handle #include directives
    if (trimmed.startsWith('#include')) {
      const m = trimmed.match(/#include\s*[<"]([^>"]+)[>"]/);
      const header = m ? m[1] : '';
      if (header && !KNOWN_HEADERS.has(header)) {
        warnings.push(`Note: #include <${header}> is not simulated.`);
      }
      outLines.push(`// shimmed: ${trimmed}`);
      continue;
    }

    if (trimmed.startsWith('#define')) {
      const m = trimmed.match(/^#define\s+([A-Za-z_]\w*)\s+(.+)$/);
      if (m) {
        outLines.push(`const ${m[1]} = ${m[2]};`);
        continue;
      }
    }

    let codePart = line;
    let commentPart = '';
    const commentIdx = findInlineCommentIndex(line);
    if (commentIdx >= 0) {
      codePart = line.slice(0, commentIdx);
      commentPart = line.slice(commentIdx);
    }

    // Editable chip markers {{id:defaultVal}} -> __chip("id", defaultVal)
    codePart = codePart.replace(/\{\{(\w+):(-?\d+(?:\.\d+)?)\}\}/g, '__chip("$1", $2)');

    // Static C++ scope resolution (e.g. AccelStepper::FULL4WIRE -> AccelStepper.FULL4WIRE)
    codePart = codePart.replace(/([A-Za-z_]\w*)::([A-Za-z_]\w*)/g, '$1.$2');

    // Library object instantiations:
    //   Servo myservo;
    //   AccelStepper wheel(AccelStepper.FULL4WIRE, 8, 10, 9, 11);
    codePart = codePart.replace(
      /\bServo\s+([A-Za-z_]\w*)\s*;/g,
      'let $1 = new Servo();'
    );
    codePart = codePart.replace(
      /\bAccelStepper\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*;/g,
      'let $1 = new AccelStepper($2);'
    );

    // Array initializers: (const) int notes[] = {262, 294, 330}; or const char* names[] = {"C4", ...};
    codePart = codePart.replace(
      /\b(const\s+)?(?:unsigned\s+)?(?:int|long|float|double|bool|boolean|byte|char\s*\*|String)\s+([A-Za-z_]\w*)\s*\[\s*\d*\s*\]\s*=\s*\{([^}]*)\}\s*;/g,
      (_m, isConst: string | undefined, name: string, items: string) =>
        `${isConst ? 'const' : 'let'} ${name} = [${items}];`
    );

    // Function declarations: void setup(), void loop(), int helper(int x)
    codePart = codePart.replace(
      /\b(?:void|int|long|unsigned\s+long|float|double|bool|boolean|String)\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*\{/,
      (_m, fnName: string, params: string) => {
        const cleanParams = params
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean)
          .map((p) =>
            p.replace(
              /^(?:const\s+)?(?:unsigned\s+)?(?:int|long|float|double|bool|boolean|byte|char\s*\*|char|String)\s+/,
              ''
            )
          )
          .join(', ');
        return `async function ${fnName}(${cleanParams}) {`;
      }
    );

    // For-loop typed initializer: for (int i = 0; ...) -> for (let i = 0; ...)
    codePart = codePart.replace(
      /\bfor\s*\(\s*(?:unsigned\s+)?(?:int|long|byte)\s+/g,
      'for (let '
    );

    // Variable declarations
    codePart = codePart.replace(
      /\bconst\s+(?:unsigned\s+)?(?:int|long|float|double|bool|boolean|byte|char\s*\*|char|String)\s+/g,
      'const '
    );
    codePart = codePart.replace(
      /\b(?:unsigned\s+)?(?:int|long|float|double|bool|boolean|byte|char\s*\*|char|String)\s+(?=[A-Za-z_]\w*\s*(?:=|;|,))/g,
      'let '
    );

    // Async calls
    codePart = codePart.replace(/\bdelay\s*\(/g, 'await delay(');
    codePart = codePart.replace(/\bdelayMicroseconds\s*\(/g, 'await delayMicroseconds(');
    codePart = codePart.replace(/\bpulseIn\s*\(/g, 'await pulseIn(');

    // Instrument executable statements inside function bodies
    const stripped = codePart.trim();
    const isExecutableInsideFn =
      braceDepth >= 1 &&
      stripped.length > 0 &&
      !stripped.startsWith('}') &&
      !stripped.startsWith('{') &&
      !stripped.startsWith('else') &&
      !stripped.startsWith('async function') &&
      !stripped.startsWith('case ') &&
      !stripped.startsWith('default:');

    if (isExecutableInsideFn) {
      const indentMatch = codePart.match(/^(\s*)/);
      const indent = indentMatch ? indentMatch[1] : '';
      outLines.push(`${indent}await __line(${lineNo}); ${stripped}${commentPart}`);
    } else {
      outLines.push(`${codePart}${commentPart}`);
    }

    const { opens, closes } = countBraces(codePart);
    braceDepth = Math.max(0, braceDepth + opens - closes);
  }

  const jsCode = `
${outLines.join('\n')}
if (typeof setup === 'function') {
  await setup();
}
if (typeof loop === 'function') {
  while (!__isStopped()) {
    await loop();
    await __tickLoop();
  }
}
`;

  try {
    // eslint-disable-next-line no-new-func
    new Function(
      '__line',
      '__chip',
      '__isStopped',
      '__tickLoop',
      'HIGH',
      'LOW',
      'INPUT',
      'OUTPUT',
      'INPUT_PULLUP',
      'LED_BUILTIN',
      'A0',
      'A1',
      'A2',
      'A3',
      'A4',
      'A5',
      'pinMode',
      'digitalWrite',
      'digitalRead',
      'analogWrite',
      'analogRead',
      'tone',
      'noTone',
      'delay',
      'delayMicroseconds',
      'pulseIn',
      'map',
      'constrain',
      'millis',
      'random',
      'randomSeed',
      'abs',
      'min',
      'max',
      'round',
      'Serial',
      'Servo',
      'AccelStepper',
      `return (async () => { ${jsCode} })();`
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      error: `Not supported in the simulator (${msg}). Try standard Uno C syntax.`,
    };
  }

  return { ok: true, jsCode, warnings };
}

function findInlineCommentIndex(line: string): number {
  let inStr: string | null = null;
  for (let i = 0; i < line.length - 1; i++) {
    const ch = line[i];
    if (inStr) {
      if (ch === '\\') i++;
      else if (ch === inStr) inStr = null;
    } else if (ch === '"' || ch === "'") {
      inStr = ch;
    } else if (ch === '/' && line[i + 1] === '/') {
      return i;
    }
  }
  return -1;
}

function countBraces(line: string): { opens: number; closes: number } {
  let opens = 0;
  let closes = 0;
  let inStr: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inStr) {
      if (ch === '\\') i++;
      else if (ch === inStr) inStr = null;
    } else if (ch === '"' || ch === "'") {
      inStr = ch;
    } else if (ch === '{') {
      opens++;
    } else if (ch === '}') {
      closes++;
    }
  }
  return { opens, closes };
}
