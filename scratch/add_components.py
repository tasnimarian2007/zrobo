import json
import re

stm32_component = {
    "id": "stm32f411-black-pill",
    "name": "STM32F411CEU6 (Black Pill)",
    "category": "Microcontroller",
    "summary": "An ARM Cortex-M4F 32-bit development board running at 100 MHz with hardware FPU, 512 KB Flash, and 128 KB SRAM. Features 5V-tolerant digital GPIOs, 2.4 MSPS 12-bit ADC with DMA, and hardware quadrature encoder timers for deterministic robotics control loops.",
    "image": "/components/stm32f411-black-pill.jpg",
    "chapters": [
        {
            "id": "1",
            "title": "ARM Cortex-M4F Architecture & Physical Buttons",
            "summary": "100 MHz core, single-precision hardware FPU, and the exact roles of NRST, BOOT0, and the KEY button on PA0.",
            "image": "/components/stm32f411-black-pill.jpg",
            "content": """### ARM Cortex-M4F 32-Bit Embedded Architecture

The **STM32F411CEU6**, popularly known as the **"Black Pill"** (most commonly produced in the WeAct Studio v3.0 / v3.1 layout), represents a massive upgrade from 8-bit beginner platforms into industrial-grade 32-bit ARM embedded engineering:

- **ARM Cortex-M4F Core:** High-speed 32-bit processor running at clock frequencies up to **100 MHz**.
- **Hardware Floating-Point Unit (FPU):** Built-in single-precision hardware FPU that executes complex IEEE 754 floating-point operations, trigonometry (sine, cosine), and matrix calculations in single clock cycles.
- **Onboard Memory:** **512 KB Flash storage** and **128 KB SRAM**, easily accommodating advanced robotics firmware, buffer rings, and FreeRTOS multitasking kernels.
- **Form Factor:** Slim, breadboard-friendly 40-pin black PCB with a modern USB Type-C connector and onboard 3.3V low-dropout (LDO) power regulation.

---

### How Many Buttons Are There?

Standard WeAct STM32F411 Black Pill boards feature **exactly three physical tactile push-buttons**:

1. **`NRST` (Hardware Reset Button — located next to USB-C):**
   - **What it does:** Pulls the microcontroller's internal NRST reset line directly to Ground (0V), immediately restarting program execution from the beginning.
   - **What it does NOT do:** It does not erase your Flash memory, reset non-volatile registers, or clear programmed boot parameters.

2. **`BOOT0` (Bootloader Select Button — located next to NRST):**
   - **What it does:** Controls which memory bank the Cortex-M4F boots from upon release of NRST or power application.
   - **DFU Upload Trick:** Holding `BOOT0` down, momentarily pressing and releasing `NRST`, and then releasing `BOOT0` forces the chip into its built-in ROM **USB DFU (Device Firmware Upgrade)** bootloader. This lets you flash firmware directly over USB-C without requiring an external ST-Link programmer.

3. **`KEY` (User Push-Button — hardwired to `PA0`):**
   - **What it does:** A general-purpose input switch available directly to your user application code. Pin `PA0` is pulled LOW to GND when pressed.
   - **Robotics Use:** Ideal for triggering calibration routines (e.g. IMU zero-point settling), toggling autonomous robot operational states, or initiating match runs without wiring external switches.""",
            "code": """// STM32duino: Non-Blocking User KEY Button on PA0
const int USER_KEY_PIN = PA0;
const int BLUE_LED_PIN = PC13; // Onboard LED (Active-LOW)

int robotState = 0;
bool lastButtonState = HIGH;

void setup() {
  pinMode(USER_KEY_PIN, INPUT_PULLUP);
  pinMode(BLUE_LED_PIN, OUTPUT);
  digitalWrite(BLUE_LED_PIN, HIGH); // Start OFF (Active-LOW)
  Serial.begin(115200);
}

void loop() {
  bool currentButton = digitalRead(USER_KEY_PIN);
  
  // Detect falling edge (button press to GND)
  if (lastButtonState == HIGH && currentButton == LOW) {
    delay(20); // Debounce delay
    if (digitalRead(USER_KEY_PIN) == LOW) {
      robotState = (robotState + 1) % 3;
      Serial.print("Switched Robot State to: ");
      Serial.println(robotState);
      
      // Blink LED to acknowledge state transition
      digitalWrite(BLUE_LED_PIN, LOW); // LED ON
      delay(80);
      digitalWrite(BLUE_LED_PIN, HIGH); // LED OFF
    }
  }
  lastButtonState = currentButton;
}""",
            "callout": {
                "type": "tip",
                "title": "USB DFU Flashing Trick",
                "text": "If your computer fails to recognize the Black Pill, hold BOOT0, tap NRST once, then release BOOT0. The device will immediately register in Device Manager as an STM32 DFU Device ready for STM32CubeProgrammer or Arduino IDE uploads."
            }
        },
        {
            "id": "2",
            "title": "Voltage Tolerance & 5V-Tolerant (FT) Digital Pins",
            "summary": "3.3V native logic rules, 5V-tolerant input pins, analog ADC limits, and power rail distribution.",
            "image": "/components/stm32f411-black-pill.jpg",
            "content": """### Voltage Tolerance & Power Rules

Embedded engineers transitioning from 5V Arduino boards must strictly follow the electrical rules of the STM32F411:

- **Native Logic Level (3.3V):** All GPIO output pins drive HIGH at **+3.3V DC** and LOW at **0V (GND)**. They can source up to **25 mA** per pin (total chip current must remain below 120 mA).
- **5V-Tolerant Inputs (FT Pins):** Unlike the ESP32 or Raspberry Pi, **most digital GPIO pins on the STM32F411 are FT (Five-Volt Tolerant)** when configured in digital input mode. You can connect a 5V digital signal (such as an HC-SR04 ultrasonic echo pulse or 5V encoder signal) directly into an FT pin without an external level shifter!

---

### Critical Voltage Exceptions (Strictly 3.3V Max)

> [!WARNING]
> While digital GPIOs are 5V-tolerant, several specialized pins are **strictly 3.3V maximum**. Applying 5V to any of the following will permanently destroy the microcontroller:
> 1. **Pins configured as Analog Inputs (ADC):** Connecting > 3.6V to an active ADC channel destroys the internal silicon analog multiplexer.
> 2. **BOOT0 Pin:** Maximum input voltage is **3.6V**.
> 3. **Oscillator Pins (`PC14` and `PC15`):** Hardwired to the 32.768 kHz RTC quartz crystal.

---

### Power & Backup Pins Summary

| Pin | Name | Electrical Specifications & Function |
|---|---|---|
| **5V** | 5V Main Power Rail | Direct connection to USB-C port via a protection Schottky diode. Can also accept an external regulated +5V power supply to run untethered. |
| **3V3** | Regulated 3.3V Output | Output of the onboard 3.3V LDO regulator. Supplies up to **300 mA** to power external sensors and modules. |
| **GND** | Electrical Ground | Common 0V electrical reference point (multiple pins located on both pin headers). |
| **VBAT** | RTC Battery Backup | Accepts **1.65V to 3.6V** from a CR2032 coin-cell battery. Keeps the internal Real-Time Clock (RTC) and 80-byte backup register bank running when main 5V/3.3V power is disconnected. |""",
            "callout": {
                "type": "warning",
                "title": "Analog 3.3V Absolute Limit",
                "text": "Never feed 5V into pins PA0-PA7 or PB0-PB1 when reading them with analogRead(). The 5V-tolerant (FT) rating only applies when a pin is configured as a digital input!"
            }
        },
        {
            "id": "3",
            "title": "Complete 40-Pin Breakdown & Hardware Subsystems",
            "summary": "Full breakdown of Port A/B/C GPIOs, 12-bit 2.4 MSPS ADCs, hardware encoder timers, and communication buses.",
            "image": "/components/stm32f411-black-pill.jpg",
            "content": """### Pinout Breakdown (What Every Point Does)

The Black Pill features two 20-pin header rows along its lateral edges (40 pins total) plus a 4-pin SWD debug header on the rear edge:

#### 1. Digital GPIOs & User LED (`PA0–PA15`, `PB0–PB15`, `PC13–PC15`)
- **32 General-Purpose I/O Pins:** Organized across Ports A, B, and C. Every pin features software-programmable internal pull-up and pull-down resistors, slew-rate controls, and external interrupt lines (EXTI).
- **Onboard User LED (`PC13`):** High-brightness blue LED hardwired to pin `PC13` in an **active-LOW** configuration:
  - `digitalWrite(PC13, LOW);` $\\rightarrow$ **LED Turns ON** (current sinks into MCU pin).
  - `digitalWrite(PC13, HIGH);` $\\rightarrow$ **LED Turns OFF**.

#### 2. Analog Input Channels (`ADC1` — 12-Bit Resolution)
- **10 Independent ADC Channels:** Located on pins `PA0` through `PA7`, and `PB0`, `PB1`.
- **Conversion Speed:** 12-bit resolution ($0\\text{ to }4095$) at up to **2.4 million samples per second (MSPS)**.
- **Direct Memory Access (DMA):** Supports circular DMA buffers, allowing the ADC to scan all 10 analog channels continuously in the background and write readings into RAM with **zero CPU cycles**.

#### 3. Hardware Timers, High-Speed PWM & Encoder Mode
- **8 Hardware Timers:** `TIM1` (16-bit advanced), `TIM2` & `TIM5` (full 32-bit resolution), `TIM3` & `TIM4` (16-bit general), `TIM9`, `TIM10`, and `TIM11`.
- **High-Frequency Motor PWM:** Generates ultrasonic PWM (> 20 kHz) to drive brushless ESCs and H-bridges silently without acoustic motor hum.
- **Hardware Quadrature Encoder Decoding:** Timers `TIM1`, `TIM2`, `TIM3`, `TIM4`, and `TIM5` have built-in hardware quadrature decoder circuits. They automatically count A/B quadrature optical/magnetic wheel encoder pulses with zero interrupt latency.

#### 4. Communication Interfaces & SWD Debug Header
- **3× USART (Hardware Serial):** Primary serial ports on `PA9 (TX1) / PA10 (RX1)` and `PA2 (TX2) / PA3 (RX2)`.
- **3× I2C Buses:** Default `I2C1` on `PB6 (SCL) / PB7 (SDA)` (with remapping to `PB8/PB9`).
- **5× SPI / I2S Buses:** Default high-speed `SPI1` on `PA5 (SCK)`, `PA6 (MISO)`, `PA7 (MOSI)`, `PA4 (NSS)`.
- **4-Pin SWD Header:** Located on the bottom edge exposing `3V3`, `SWDIO (PA13)`, `SWCLK (PA14)`, and `GND`. Plugs into an **ST-Link V2** programmer for real-time breakpoints, live memory variable watches, and hardware debugging.

---

### Pins Requiring Caution

| Pin Pair | Hardwired Hardware Function | Usage Precaution |
|---|---|---|
| **PA11 & PA12** | USB D- (`DM`) and USB D+ (`DP`) | Connected directly to the USB-C port. Avoid using for external circuits if USB serial or DFU upload is required. |
| **PA13 & PA14** | SWD Debug (`SWDIO` and `SWCLK`) | Connected to the SWD header. Reassigning them as GPIOs disables ST-Link debugging until the MCU is reset. |
| **PC14 & PC15** | 32.768 kHz RTC Quartz Oscillator | Connected to the low-frequency crystal. Maximum current drive capability is only **3 mA**; never drive LEDs or inductive loads with them. |""",
            "callout": {
                "type": "spec",
                "title": "Hardware Quadrature Encoders",
                "text": "Never use software pin interrupts to read high-speed wheel encoders on mobile robots. The Black Pill's TIM1-TIM5 timers count both A/B encoder channels in pure hardware up to tens of megahertz."
            }
        },
        {
            "id": "4",
            "title": "Robotics Applications & Firmware Example",
            "summary": "Why the Black Pill is chosen for line-followers, PID motor controllers, and real-time sensor hubs.",
            "image": "/components/stm32f411-black-pill.jpg",
            "content": """### Why We Use the Black Pill in Robotics

The STM32F411 hits a perfect sweet spot of **cost, ultra-compact footprint, and deterministic real-time performance**:

1. **High-Speed Line-Followers & Micromouse Roamers:** Executes 10-channel phototransistor array normalization, calibration, and weighted-average centroid calculations in under **50 microseconds**.
2. **Deterministic PID Velocity Loops:** Calculates floating-point Proportional-Integral-Derivative equations and writes 25 kHz PWM updates without operating system jitter.
3. **Sensor Hub for ROS 2:** Reads multi-axis IMUs and encoders over SPI/I2C and streams structured telemetry frames to a companion computer (such as a Raspberry Pi or Jetson) over high-speed USB virtual serial.""",
            "code": """// High-Frequency PWM Motor Control with User Button Toggle
#define PWM_MOTOR_PIN PA8   // TIM1_CH1 High-Speed PWM
#define USER_KEY_PIN  PA0   // Tactile push button (Active-LOW)
#define LED_PIN       PC13  // Status LED (Active-LOW)

int currentSpeed = 0;

void setup() {
  pinMode(USER_KEY_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, HIGH); // Off
  
  // Configure high-frequency PWM for silent motor drive
  analogWriteFrequency(20000); // 20 kHz PWM
  analogWrite(PWM_MOTOR_PIN, 0);
}

void loop() {
  // Toggle motor speed state when KEY button pressed
  if (digitalRead(USER_KEY_PIN) == LOW) {
    delay(25); // Debounce
    if (digitalRead(USER_KEY_PIN) == LOW) {
      currentSpeed = (currentSpeed == 0) ? 180 : 0;
      analogWrite(PWM_MOTOR_PIN, currentSpeed);
      
      // Mirror active state on onboard blue LED
      digitalWrite(LED_PIN, (currentSpeed > 0) ? LOW : HIGH);
      
      while(digitalRead(USER_KEY_PIN) == LOW); // Wait for release
    }
  }
}"""
        }
    ]
}

teensy_component = {
    "id": "pjrc-teensy-41",
    "name": "PJRC Teensy 4.1",
    "category": "Microcontroller",
    "summary": "An ultra-high-performance 32-bit ARM Cortex-M7 crossover microcontroller board running at 600 MHz with 64-bit double-precision FPU, 8 MB Flash, 1 MB RAM, 35 PWM channels, 3 CAN controllers, 4-bit SDIO microSD, and USB Host capabilities.",
    "image": "/components/teensy-41.jpg",
    "chapters": [
        {
            "id": "1",
            "title": "600 MHz Cortex-M7 Architecture & The Program Button",
            "summary": "NXP i.MX RT1062 crossover processor, dual-issue superscalar pipeline, and the true role of the Program button.",
            "image": "/components/teensy-41.jpg",
            "content": """### 600 MHz Cortex-M7 Crossover Powerhouse

The **PJRC Teensy 4.1** is widely considered the highest-performance microcontroller board available in a breadboard format. Designed around the **NXP i.MX RT1062** "crossover" processor, it merges desktop computing speeds with the hard real-time I/O of a microcontroller:

- **600 MHz Clock Speed:** Powered by an ARM Cortex-M7 processor executing at **600 MHz** (stably overclockable to 816 MHz+ with active cooling).
- **Dual-Issue Superscalar Pipeline:** Capable of executing **two instructions per clock cycle**, delivering up to 3000 CoreMark of raw compute.
- **Hardware Floating-Point Units (FPUs):** Features both a **64-bit double-precision FPU** and a **32-bit single-precision FPU** in hardware.
- **Massive Memory Subsystem:** **8 MB Flash storage** (running over a 60 MHz QSPI interface) and **1 MB internal tightly-coupled RAM (TCM)**, expandable with up to **16 MB external PSRAM**.

---

### How Many Buttons Are There?

The Teensy 4.1 has **exactly one physical push-button**, located near the onboard microSD card slot:

#### The Program Button (NOT a Reset Button!)
- **What it does:** Pressing this button signals a dedicated secondary bootloader chip (the NXP MKL02) on the board to halt the main i.MX RT1062 core and place it into **HalfKay Bootloader mode**, waiting to receive new compiled firmware over USB from Teensyduino / Teensy Loader.
- **Crucial Distinction:** Pressing this button **does not reset or reboot your running program**—it suspends execution and waits for a code upload. If you press it accidentally, your robot will stop moving until you cycle power or upload new code!
- **How to Reboot:** To reset a running sketch without reprogramming, you must either cycle power or wire an external switch between the `On/Off` pin and `GND`.""",
            "code": """// Teensy 4.1: High-Speed 64-Bit Double-Precision Math Benchmark
void setup() {
  Serial.begin(115200);
  while (!Serial && millis() < 3000); // Wait for serial monitor

  Serial.println("=========================================");
  Serial.println("Teensy 4.1 600 MHz FPU Benchmark");
  Serial.print("CPU Frequency: ");
  Serial.print(F_CPU / 1000000);
  Serial.println(" MHz");
  Serial.println("=========================================");

  uint32_t startMicros = micros();
  double accumulator = 1.0000001;

  // Execute 500,000 double-precision floating-point multiplications
  for (int i = 0; i < 500000; i++) {
    accumulator = accumulator * 1.000001;
  }
  uint32_t duration = micros() - startMicros;

  Serial.print("500,000 64-bit Double Multiplications Completed In: ");
  Serial.print(duration);
  Serial.println(" microseconds!");
  Serial.print("Result: ");
  Serial.println(accumulator, 6);
}

void loop() {}""",
            "callout": {
                "type": "tip",
                "title": "Program Button vs Reset",
                "text": "Never press the button on the Teensy 4.1 expecting your robot to restart. That button is exclusively for firmware flashing. To reboot, momentarily pull the On/Off pin to GND."
            }
        },
        {
            "id": "2",
            "title": "The #1 Rule: Strict 3.3V Logic (Zero 5V Tolerance)",
            "summary": "Strict 3.3V logic boundaries, catastrophic 5V destruction warning, VIN limits, and power management.",
            "image": "/components/teensy-41.jpg",
            "content": """### CRITICAL HARDWARE WARNING: Strict 3.3V Logic

> [!CAUTION]
> **The Teensy 4.1 is STRICTLY 3.3V ONLY.**
> **NOT A SINGLE I/O PIN ON THE BOARD IS 5V-TOLERANT.**
> Connecting a 5V sensor output (such as an unmodified HC-SR04 ECHO line, 5V encoder, or 5V logic board) to ANY digital or analog pin will **instantly and permanently destroy the i.MX RT1062 processor chip**. Always use a logic level converter or resistor voltage divider when interfacing with 5V components!

---

### Power Pins & Rules

| Pin | Name | Electrical Specifications & Function |
|---|---|---|
| **VIN** | Voltage Input Supply | Accepts **3.6V to 5.5V DC** (fed directly into the onboard 3.3V voltage regulator). It is tied directly to the USB 5V rail unless the bottom `VUSB-VIN` copper trace is intentionally cut. |
| **VUSB** | USB 5V Rail | Direct access to the raw +5V coming from the micro-USB cable. |
| **3.3V** | Regulated Output | Clean regulated +3.3V output supplying up to **250 mA** for external low-power sensors and peripherals. |
| **GND** | Electrical Ground | Common 0V ground reference (multiple pins located on the perimeter). |
| **VBAT** | RTC Coin Cell Input | Connects to a 3V lithium coin cell (e.g. CR2032) to keep the internal RTC date/time generator running indefinitely when main power is removed. |
| **On/Off** | Power State Control | Holding this pin to GND for **5 seconds** completely powers down the internal 3.3V regulator (dropping power consumption to mere microamps). A brief tap to GND turns the board back on. |""",
            "callout": {
                "type": "warning",
                "title": "VIN Absolute Voltage Ceiling",
                "text": "Never connect a 2S/3S/4S LiPo battery (7.4V to 14.8V) or 9V battery directly to VIN. VIN cannot exceed 5.5V. Always step battery voltages down to 5.0V using an external buck regulator first."
            }
        },
        {
            "id": "3",
            "title": "55-Pin Breakdown, 35 PWM Channels & High-Speed Interfaces",
            "summary": "55 I/O pins, 35 independent FlexPWM channels, 8 UARTs, 3 CAN buses, and built-in SDIO microSD slot.",
            "image": "/components/teensy-41.jpg",
            "content": """### Pinout Breakdown & Onboard Interfaces

The Teensy 4.1 provides **55 total I/O pins**: 42 outer breadboard-compatible pins (0 through 41 plus power) and 13 internal underside pads:

#### 1. Digital GPIOs & User LED (Pins 0 to 41)
- **42 High-Speed Digital I/Os:** Every outer pin features programmable drive strength, slew-rate control, and dedicated interrupt lines.
- **Onboard Orange LED (`Pin 13`):** Directly driven by digital pin 13 (`HIGH` = ON, `LOW` = OFF).

#### 2. Analog Inputs (Pins 14–27 & 38–41 — 18 Channels)
- **18 Analog Channels:** Routed to two independent 12-bit ADCs (sampling up to 12-bit resolution, $0\\text{ to }4095$).
- **Dual ADC Architecture:** Allows simultaneous synchronized sampling of two analog signals (such as motor current shunt resistors).

#### 3. Hardware PWM (35 Independent Channels)
- **35 PWM-Capable Pins:** Powered by NXP's FlexPWM and QuadTimer modules.
- **Independent Frequencies:** Unlike basic microcontrollers where timers force groups of pins to share identical PWM frequencies, Teensy 4.1 allows **independent frequencies and up to 16-bit duty-cycle resolution** across dozens of motor ESCs and servos simultaneously.

#### 4. Industrial Robotics Communication Buses
- **8× Hardware UART (Serial):** `Serial1` through `Serial8` (e.g., Pins 0/1, 7/8, 14/15, 16/17, 20/21, 24/25, 28/29, 34/35), each equipped with hardware FIFO buffers so high-baud GPS, LiDAR, and telemetry streams never drop bytes.
- **3× I2C Buses:** `Wire` (Pins 19 SCL / 18 SDA), `Wire1` (Pins 16 SCL1 / 17 SDA1), and `Wire2` (Pins 24 SCL2 / 25 SDA2).
- **3× SPI Buses:** Primary `SPI` (Pins 11 MOSI, 12 MISO, 13 SCK, 10 CS) plus `SPI1` and `SPI2`.
- **3× CAN Bus Controllers (Including CAN FD):** Native automotive/robotics `CAN 2.0B` (Pins 22/23, 0/1) and high-speed `CAN FD` (Pins 30/31) for daisy-chaining smart brushless servo actuators (requires external 3.3V CAN transceiver chips).

#### 5. Specialized Onboard High-Speed Interfaces
- **Built-in 4-Bit SDIO microSD Slot:** Connected directly to the processor's native 4-bit SDIO bus (transferring at tens of megabytes per second—over 4× faster than SPI-based SD modules).
- **5-Pin USB Host Header:** Allows the Teensy 4.1 to act as a **USB Host**, connecting directly to USB joysticks, flight sticks, keyboards, mice, and flash drives.
- **6-Pin Ethernet PHY Header:** Connect an inexpensive DP83825 magjack breakout to enable native **10/100 Mbit wired Ethernet** with microsecond latency.
- **Underside QSPI Memory Pads:** Solder pads on the underside accommodate up to **16 MB extra PSRAM** or external Flash storage.""",
            "callout": {
                "type": "spec",
                "title": "Black-Box Telemetry at Megabytes/sec",
                "text": "The onboard SD card uses 4-bit SDIO hardware, enabling high-rate multi-channel flight telemetry and sensor black-box logging at over 20 MB/s without blocking main loop execution."
            }
        },
        {
            "id": "4",
            "title": "Robotics Applications & 32-Bit Benchmark Comparison",
            "summary": "Kalman filters, legged kinematics, brushless FOC, and full comparative matrix against STM32F411.",
            "image": "/components/teensy-41.jpg",
            "content": """### Why We Use the Teensy 4.1 in Robotics

The Teensy 4.1 is the premier choice when a robotic system demands desktop-grade computational throughput with microsecond-level deterministic timing:

- **1 kHz+ Extended Kalman Filters (EKF):** Blends multi-axis IMU, optical flow, and GPS sensor matrices in real time.
- **Quadruped & Hexapod Inverse Kinematics:** Computes real-time dynamic leg gait equations and trigonometric foot trajectories across 12 to 18 DOF without lag.
- **Brushless Motor Field-Oriented Control (FOC):** Executes high-rate current vector transformations (Clarke & Park transforms) for smooth, silent actuator torque control.

---

### Side-by-Side Architectural Comparison

| Feature | STM32F411 ("Black Pill") | PJRC Teensy 4.1 |
|---|---|---|
| **Processor Core** | ARM Cortex-M4F (Single-issue) | ARM Cortex-M7 (Dual-issue superscalar) |
| **Clock Speed** | 100 MHz | 600 MHz (overclockable to 816 MHz+) |
| **Hardware FPU** | 32-bit Single-Precision | 64-bit Double & 32-bit Single-Precision |
| **Flash / SRAM** | 512 KB Flash / 128 KB SRAM | 8 MB Flash / 1 MB RAM (+16 MB expandable) |
| **Physical Buttons** | 3 (NRST, BOOT0, KEY on PA0) | 1 (Program bootloader button only) |
| **GPIO Logic Level** | 3.3V (Most digital pins 5V-tolerant) | **Strictly 3.3V ONLY** (Zero 5V tolerance) |
| **VIN Power Limit** | +5V via USB or 5V pin | 3.6V to 5.5V max |
| **Analog Inputs** | 10 channels (12-bit ADC, 2.4 MSPS) | 18 channels (12-bit dual ADCs) |
| **Hardware PWM** | 8 timers (High-frequency PWM) | **35 independent PWM channels** |
| **Communication** | 3× USART, 3× I2C, 5× SPI, USB OTG | 8× UART, 3× I2C, 3× SPI, 3× CAN (FD), Ethernet, USB Host |
| **Best Robotics Role** | High-speed line followers, PID controllers | Hexapods, flight controllers, high-rate loggers |""",
            "code": """// Teensy 4.1: Multi-Channel FlexPWM & High-Baud Telemetry
#define MOTOR_LEFT_PWM   2  // FlexPWM channel
#define MOTOR_RIGHT_PWM  3  // FlexPWM channel
#define STATUS_LED      13  // Onboard Orange LED

void setup() {
  pinMode(STATUS_LED, OUTPUT);
  
  // Set independent PWM resolution and frequency
  analogWriteResolution(12); // 0 to 4095 duty resolution
  analogWriteFrequency(MOTOR_LEFT_PWM, 25000);  // 25 kHz
  analogWriteFrequency(MOTOR_RIGHT_PWM, 25000); // 25 kHz

  // Initialize high-baud hardware serial
  Serial.begin(2000000); // 2 Mbit/sec telemetry
}

void loop() {
  static uint32_t lastTelemetry = 0;
  
  // 500 Hz control loop (every 2 ms)
  if (micros() - lastTelemetry >= 2000) {
    lastTelemetry = micros();
    
    // Command motors
    analogWrite(MOTOR_LEFT_PWM, 2048);  // 50% duty
    analogWrite(MOTOR_RIGHT_PWM, 2048); // 50% duty
    
    // Stream high-rate telemetry
    Serial.printf("TELEM,t:%lu,M1:2048,M2:2048\\n", millis());
    
    // Toggle status heartbeat
    digitalWrite(STATUS_LED, !digitalRead(STATUS_LED));
  }
}"""
        }
    ]
}

# Read existing componentsData.js
file_path = r"c:\Users\DELL\Desktop\ZRobo\src\data\componentsData.js"
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# Check if stm32f411-black-pill already in content
if "stm32f411-black-pill" in content:
    print("STM32 already present, skipping.")
else:
    # Find the end of COMPONENTS_DATA array: last "];"
    last_bracket_idx = content.rfind("];")
    if last_bracket_idx != -1:
        # Format the two components as JS code
        def to_js(obj):
            return json.dumps(obj, indent=2)

        # Build JS string
        # We can construct valid JS representation
        js_code = ",\n  " + json.dumps(stm32_component, indent=2) + ",\n  " + json.dumps(teensy_component, indent=2) + "\n];\n"
        
        new_content = content[:last_bracket_idx] + js_code
        with open(file_path, "w", encoding="utf-8") as f:
            f.write(new_content)
        print("Successfully appended STM32F411 and Teensy 4.1 to componentsData.js!")
    else:
        print("Could not find closing bracket in componentsData.js")

