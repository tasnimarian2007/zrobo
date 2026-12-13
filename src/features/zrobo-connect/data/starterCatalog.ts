import {
  EditorialArticle,
  EngineerProfile,
  FeedPost,
  OpportunityEvent,
  ProjectItem,
} from '../types/connect';

import quadrupedImg from '../assets/images/robotics_quadruped_studio_1796870907488.jpg';
import armImg from '../assets/images/robotics_arm_precision_1796870908192.jpg';
import droneImg from '../assets/images/robotics_drone_autonomous_1796870910667.jpg';
import pcbImg from '../assets/images/robotics_pcb_microcontroller_1796870908395.jpg';
import arenaImg from '../assets/images/robotics_competition_arena_1796870911092.jpg';

import nilaPortrait from '../assets/images/engineer_nila_portrait_1796873115952.jpg';
import kenjiPortrait from '../assets/images/engineer_kenji_portrait_1796873137806.jpg';
import elenaPortrait from '../assets/images/engineer_elena_portrait_1796873117477.jpg';
import arjunPortrait from '../assets/images/engineer_arjun_portrait_1796873117072.jpg';

export const ZROBO_LOGO_PATH = '/assets/aistudio/WhatsApp_Image_2026-12-09_at_10.04.28_PM_05aac0b3.jpeg';

export const STUDIO_IMAGES = {
  quadruped: quadrupedImg,
  arm: armImg,
  drone: droneImg,
  pcb: pcbImg,
  arena: arenaImg,
} as const;

export const ENGINEER_AVATARS = {
  nila: nilaPortrait,
  kenji: kenjiPortrait,
  elena: elenaPortrait,
  arjun: arjunPortrait,
} as const;

export const STARTER_PROFILES: EngineerProfile[] = [
  {
    uid: 'starter_eng_nila',
    username: 'nila_kinetics',
    displayName: 'Nila Rahman',
    avatarUrl: ENGINEER_AVATARS.nila,
    headline: 'Legged locomotion & embedded FOC motor control',
    bio: 'Undergraduate mechatronics student building open-hardware quadrupeds, BLDC gimbal controllers, and ROS 2 state estimators.',
    country: 'Singapore',
    school: 'National University of Singapore',
    educationLevel: 'undergraduate',
    fieldOfStudy: 'Mechanical & Robotics Engineering',
    skills: ['ROS 2', 'C++', 'STM32', 'PCB Design', 'Inverse Kinematics', 'CAN Bus'],
    interests: ['Quadrupeds', 'Actuator Design', 'SLAM'],
    githubUrl: 'https://github.com/nila-kinetics',
    profileVisibility: 'public',
    isMinor: false,
    searchable: true,
    allowConnectionRequestsFrom: 'everyone',
    verifiedGoogleMember: true,
    projectCount: 4,
    followerCount: 184,
    connectionCount: 46,
    helpedCount: 19,
    status: 'active',
    isStarter: true,
  },
  {
    uid: 'starter_eng_kenji',
    username: 'kenji_aero',
    displayName: 'Kenji Takahashi',
    avatarUrl: ENGINEER_AVATARS.kenji,
    headline: 'Autonomous MAV navigation & LiDAR odometry',
    bio: 'Focusing on GPS-denied indoor micro aerial vehicles, custom ESP32-S3 flight stacks, and lightweight EKF sensor fusion.',
    country: 'Japan',
    school: 'Tokyo Institute of Technology',
    educationLevel: 'postgraduate',
    fieldOfStudy: 'Control Systems Engineering',
    skills: ['ESP32', 'Python', 'PX4', 'LiDAR SLAM', 'FreeRTOS', 'KiCad'],
    interests: ['Autonomous Drones', 'Embedded Vision', 'Sensor Fusion'],
    githubUrl: 'https://github.com/kenji-aero',
    profileVisibility: 'public',
    isMinor: false,
    searchable: true,
    allowConnectionRequestsFrom: 'everyone',
    verifiedGoogleMember: true,
    projectCount: 6,
    followerCount: 239,
    connectionCount: 62,
    helpedCount: 27,
    status: 'active',
    isStarter: true,
  },
  {
    uid: 'starter_eng_elena',
    username: 'elena_manipulators',
    displayName: 'Elena Lindqvist',
    avatarUrl: ENGINEER_AVATARS.elena,
    headline: 'Precision desktop manipulators & harmonic drives',
    bio: 'Designing low-backlash 6-DOF desktop robotic arms for university labs using machined aluminum links and closed-loop stepper drivers.',
    country: 'Sweden',
    school: 'KTH Royal Institute of Technology',
    educationLevel: 'undergraduate',
    fieldOfStudy: 'Mechatronics',
    skills: ['CAD', 'SolidWorks', 'Python', 'Motion Planning', 'Stepper Control', 'ROS 2'],
    interests: ['Robotic Arms', 'Compliant Mechanisms', 'Precision Machining'],
    githubUrl: 'https://github.com/elena-manipulators',
    profileVisibility: 'public',
    isMinor: false,
    searchable: true,
    allowConnectionRequestsFrom: 'everyone',
    verifiedGoogleMember: true,
    projectCount: 3,
    followerCount: 152,
    connectionCount: 38,
    helpedCount: 14,
    status: 'active',
    isStarter: true,
  },
  {
    uid: 'starter_eng_arjun',
    username: 'arjun_silicon',
    displayName: 'Arjun Menon',
    avatarUrl: ENGINEER_AVATARS.arjun,
    headline: '4-layer mixed-signal robotics PCBs & firmware',
    bio: 'Building clean power distribution boards, high-current ESCs, and deterministic C++ firmware for student robotics teams.',
    country: 'India',
    school: 'IIT Madras',
    educationLevel: 'undergraduate',
    fieldOfStudy: 'Electrical Engineering',
    skills: ['KiCad', 'ESP32', 'C', 'Power Electronics', 'Oscilloscope Debug', 'SPI/I2C'],
    interests: ['Flight Controllers', 'Battery Management', 'Motor Drivers'],
    githubUrl: 'https://github.com/arjun-silicon',
    profileVisibility: 'public',
    isMinor: false,
    searchable: true,
    allowConnectionRequestsFrom: 'everyone',
    verifiedGoogleMember: true,
    projectCount: 5,
    followerCount: 210,
    connectionCount: 51,
    helpedCount: 31,
    status: 'active',
    isStarter: true,
  },
];

export const STARTER_PROJECTS: ProjectItem[] = [
  {
    id: 'starter_proj_aurora',
    ownerId: 'starter_eng_nila',
    ownerUsername: 'nila_kinetics',
    ownerDisplayName: 'Nila Rahman',
    slug: 'aurora-1-open-quadruped',
    title: 'Aurora-1 Compact Carbon Quadruped',
    shortDescription:
      '12-DOF agile student quadruped with quasi-direct-drive BLDC actuators, onboard Jetson Orin Nano, and 500 Hz whole-body MPC gait control.',
    category: 'robotics',
    difficulty: 'advanced',
    status: 'completed',
    visibility: 'public',
    contentStatus: 'published',
    coverImageUrl: STUDIO_IMAGES.quadruped,
    tags: ['quadruped', 'ros2', 'foc', 'can-bus', 'mpc'],
    docsProblem:
      'Research-grade legged platforms remain out of reach for most student robotics labs, while low-cost servo quadrupeds lack torque transparency and impact compliance.',
    docsObjectives:
      'Deliver a sub-6.5 kg open-documentation quadruped under $1,400 BOM capable of 1.2 m/s trotting, compliant landing, and closed-loop depth-camera terrain awareness.',
    docsArchitecture:
      'Twelve 9:1 planetary quasi-direct-drive BLDC modules communicate over dual 1 Mbps CAN-FD buses to an STM32H7 real-time spine running at 1 kHz. A Jetson Orin Nano executes ROS 2 terrain mapping and convex MPC trajectory generation.',
    docsChallenges:
      'Early prototypes suffered from CAN bus frame drops during simultaneous 12-joint torque spikes and noticeable backlash in 3D-printed shin links.',
    docsSolutions:
      'Migrated the leg linkages to 3 mm woven carbon-fiber plates with titanium shoulder pins and introduced DMA double-buffered CAN-FD scheduling with deterministic 1 ms slot offsets.',
    docsLearnings:
      'Mechanical stiffness at the knee joint impacts contact estimation accuracy far more than IMU sampling rate above 400 Hz.',
    componentsList: [
      '12x 5010 360KV BLDC + 9:1 Planetary Gearbox',
      'STM32H743 Real-Time Spine Controller',
      'NVIDIA Jetson Orin Nano 8GB',
      'Intel RealSense D435i Depth Module',
      '6S 4500mAh LiPo + Custom Smart BMS (Safety fused 40A)',
    ],
    repoUrl: 'https://github.com/nila-kinetics/aurora-1-quadruped',
    codeLanguage: 'cpp',
    codeSnippet: `// 500 Hz quasi-direct-drive impedance torque law
void computeLegTorque(const JointState& q, const JointTarget& ref, float* tau_out) {
  for (int i = 0; i < 3; ++i) {
    const float pos_err = ref.pos[i] - q.pos[i];
    const float vel_err = ref.vel[i] - q.vel[i];
    const float raw_tau = ref.kp[i] * pos_err + ref.kd[i] * vel_err + ref.tau_ff[i];
    tau_out[i] = std::clamp(raw_tau, -MAX_JOINT_TORQUE_NM, MAX_JOINT_TORQUE_NM);
  }
}`,
    license: 'MIT License',
    allowRemix: true,
    acceptHelpRequests: true,
    likeCount: 142,
    commentCount: 18,
    viewCount: 1840,
    featured: true,
    createdAtLabel: 'Nov 24, 2026',
    isStarter: true,
  },
  {
    id: 'starter_proj_drobotics',
    ownerId: 'starter_eng_elena',
    ownerUsername: 'elena_manipulators',
    ownerDisplayName: 'Elena Lindqvist',
    slug: 'drobotics-6ax-desktop-arm',
    title: 'Drobotics 6-AX Precision Desktop Manipulator',
    shortDescription:
      'Anodized aluminum 6-DOF benchtop arm featuring closed-loop magnetic encoders, internal cable routing, and MoveIt 2 pick-and-place repeatability within 0.15 mm.',
    category: 'mechanical',
    difficulty: 'intermediate',
    status: 'completed',
    visibility: 'public',
    contentStatus: 'published',
    coverImageUrl: STUDIO_IMAGES.arm,
    tags: ['6-dof', 'cad', 'moveit2', 'aluminum', 'kinematics'],
    docsProblem:
      'Educational desktop arms often sacrifice structural rigidity and expose wiring harnesses that snag during full-envelope calibration.',
    docsObjectives:
      'Machine a modular desktop 6-axis arm with hollow cross-roller bearings, 14-bit magnetic encoders on every joint, and clean single-harness internal routing.',
    docsArchitecture:
      'Closed-loop NEMA 17 & NEMA 23 actuators drive cycloidal reducers on axes 1-3 and belt-reduced harmonic stages on axes 4-6. Trajectory splines stream from ROS 2 MoveIt 2 over USB-CDC.',
    docsChallenges:
      'Thermal drift on the base stepper driver introduced 0.35 mm vertical sag after 45 minutes of continuous pick-and-place cycling.',
    docsSolutions:
      'Coupled the base driver directly to the brushed stainless-steel pedestal as a passive heatsink and tuned dynamic holding-current scaling.',
    docsLearnings:
      'Hollow-shaft routing adds 15% CAD time upfront but cuts assembly troubleshooting time in half.',
    componentsList: [
      '6061-T6 CNC Anodized Aluminum Link Set',
      '6x AS5048A 14-bit Magnetic Encoders',
      '3x Closed-Loop NEMA 23 + 3x NEMA 17 Steppers',
      'Parallel Two-Finger Compliant Micro Gripper',
    ],
    repoUrl: 'https://github.com/elena-manipulators/drobotics-6ax',
    codeLanguage: 'python',
    codeSnippet: `# Analytical damped least-squares inverse kinematics step
import numpy as np

def ik_step(J: np.ndarray, error_6d: np.ndarray, damping: float = 0.04) -> np.ndarray:
    jt = J.T
    inv_term = np.linalg.inv(J @ jt + (damping ** 2) * np.eye(6))
    return jt @ inv_term @ error_6d`,
    license: 'CERN-OHL-S v2',
    allowRemix: true,
    acceptHelpRequests: true,
    likeCount: 118,
    commentCount: 14,
    viewCount: 1390,
    featured: true,
    createdAtLabel: 'Nov 18, 2026',
    isStarter: true,
  },
  {
    id: 'starter_proj_x1drone',
    ownerId: 'starter_eng_kenji',
    ownerUsername: 'kenji_aero',
    ownerDisplayName: 'Kenji Takahashi',
    slug: 'drone-x1-lidar-indoor-mav',
    title: 'Drone X-1 Alpha GPS-Denied LiDAR MAV',
    shortDescription:
      'Sub-950g carbon-frame quadcopter equipped with a compact 360-degree spinning LiDAR for autonomous indoor corridor mapping and obstacle avoidance.',
    category: 'ai_ml',
    difficulty: 'advanced',
    status: 'in_progress',
    visibility: 'public',
    contentStatus: 'published',
    coverImageUrl: STUDIO_IMAGES.drone,
    tags: ['drone', 'lidar', 'slam', 'px4', 'autonomous'],
    docsProblem:
      'Optical-flow drones drift in low-texture concrete tunnels and dim warehouse interiors where visual features vanish.',
    docsObjectives:
      'Fuse 2D spinning LiDAR scan-matching with a downward ToF rangefinder and IMU EKF to achieve <4 cm hover stability without GPS.',
    docsArchitecture:
      'A custom 3K carbon X-frame isolates the LiDAR mast via silicone dampers. Onboard Raspberry Pi CM4 executes Hector-style scan matching at 20 Hz and feeds external vision pose over MAVLink to PX4.',
    docsChallenges:
      'Propeller blade vibration harmonics around 180 Hz induced false scan curvature during aggressive yaw maneuvers.',
    docsSolutions:
      'Added a 3-point Shore-30A elastomer mount under the LiDAR plinth and synchronized IMU timestamps to each scan packet.',
    docsLearnings:
      'Weight savings on the battery cage gave 4 extra minutes of hover endurance, unlocking longer mapping loops.',
    componentsList: [
      'Compact 360-deg Solid-State / Spinning LiDAR Module',
      'Raspberry Pi Compute Module 4 (4GB)',
      '4x 2207 1950KV Brushless Motors + 4-in-1 45A ESC',
      'VL53L1X Downward ToF Altimeter',
    ],
    repoUrl: 'https://github.com/kenji-aero/drone-x1-alpha',
    codeLanguage: 'python',
    codeSnippet: `# Publish fused LiDAR pose to PX4 MAVLink EKF2
def publish_vision_pose(mav, stamp_us: int, pos_ned, rpy_rad):
    mav.vision_position_estimate_send(
        stamp_us,
        float(pos_ned[0]), float(pos_ned[1]), float(pos_ned[2]),
        float(rpy_rad[0]), float(rpy_rad[1]), float(rpy_rad[2]),
    )`,
    license: 'Apache-2.0',
    allowRemix: true,
    acceptHelpRequests: true,
    likeCount: 97,
    commentCount: 11,
    viewCount: 1125,
    featured: false,
    createdAtLabel: 'Nov 10, 2026',
    isStarter: true,
  },
  {
    id: 'starter_proj_aeroflow',
    ownerId: 'starter_eng_arjun',
    ownerUsername: 'arjun_silicon',
    ownerDisplayName: 'Arjun Menon',
    slug: 'aeroflow-s3-flight-controller',
    title: 'AeroFlow S3 Open Flight & Rover Controller PCB',
    shortDescription:
      '4-layer matte-white ENIG PCB built around ESP32-S3-WROOM-1 with dual LDO clean analog rails, 8-channel DShot/PWM output, native CAN, and onboard IMU.',
    category: 'electronics',
    difficulty: 'intermediate',
    status: 'completed',
    visibility: 'public',
    contentStatus: 'published',
    coverImageUrl: STUDIO_IMAGES.pcb,
    tags: ['esp32-s3', 'pcb', 'kicad', 'can-bus', 'embedded'],
    docsProblem:
      'Breadboard jumper wires between ESP32 devkits, IMUs, and servo buses routinely fail during competition vibration tests.',
    docsObjectives:
      'Design a compact 62x52 mm 4-layer student robotics controller with JST-GH locking headers, isolated sensor LDOs, USB-C flashing, and clean silkscreen pinouts.',
    docsArchitecture:
      'Layer stackup uses Signal-GND-Power-Signal with dedicated star-ground return under the ICM-42688/MPU6050 IMU footprint. Supports 8 motor outputs, CAN transceiver, SPI, I2C, and dual UART.',
    docsChallenges:
      'Rev 1.0 exhibited 40 mV ripple on the 3.3V sensor rail when Wi-Fi telemetry transmitted bursts.',
    docsSolutions:
      'Rev 1.2 split the RF/MCU regulator from the IMU LDO and added ferrite-bead pi filtering with 22 uF low-ESR ceramic decoupling.',
    docsLearnings:
      'Locking JST-GH connectors eliminated 100% of field wiring failures across three hackathon builds.',
    componentsList: [
      'ESP32-S3-WROOM-1 Dual-Core 240 MHz MCU',
      'Dual Low-Noise 3.3V LDO Regulators',
      'SN65HVD230 3.3V CAN Bus Transceiver',
      '6-Axis IMU + Locking JST-GH Connector Harness',
    ],
    repoUrl: 'https://github.com/arjun-silicon/aeroflow-s3-pcb',
    codeLanguage: 'cpp',
    codeSnippet: `// Configure 1 MHz SPI transaction for onboard IMU DMA read
spi_device_interface_config_t imu_cfg = {
    .mode = 3,
    .clock_speed_hz = 8 * 1000 * 1000,
    .spics_io_num = PIN_IMU_CS,
    .queue_size = 4,
};`,
    license: 'MIT License',
    allowRemix: true,
    acceptHelpRequests: true,
    likeCount: 164,
    commentCount: 22,
    viewCount: 2150,
    featured: true,
    createdAtLabel: 'Oct 29, 2026',
    isStarter: true,
  },
];

export const STARTER_POSTS: FeedPost[] = [
  {
    id: 'starter_post_q1',
    authorId: 'starter_eng_arjun',
    authorUsername: 'arjun_silicon',
    authorDisplayName: 'Arjun Menon',
    kind: 'question',
    category: 'technical_help',
    title: 'Best practice for eliminating I2C bus lockups on ESP32-S3 when driving 4 high-torque servos?',
    body: 'We are powering four 20 kg-cm digital servos off an external 6V buck converter sharing ground with an ESP32-S3. Whenever two servos stall simultaneously, the BNO085 IMU on the I2C bus hangs until a hard power cycle. Pull-ups are currently 4.7k to 3.3V. Has anyone solved this cleanly in hardware and firmware?',
    visibility: 'public',
    contentStatus: 'published',
    isQuestion: true,
    solved: true,
    acceptedCommentId: 'starter_ans_1',
    tags: ['esp32', 'i2c', 'servos', 'noise-immunity'],
    likeCount: 34,
    commentCount: 2,
    createdAtLabel: 'Dec 6, 2026',
    isStarter: true,
    starterComments: [
      {
        id: 'starter_ans_1',
        authorId: 'starter_eng_nila',
        authorUsername: 'nila_kinetics',
        authorDisplayName: 'Nila Rahman',
        body: 'Two fixes together eliminated this completely on our quadruped spine: (1) drop I2C pull-ups to 2.2k and add a 1000 uF low-ESR bulk cap right at the servo rail input to catch stall transients, and (2) run a 9-clock SCL bit-bang bus recovery sequence before re-initializing Wire whenever a timeout occurs.',
        codeSnippet: `void recoverI2CBus(int sda, int scl) {
  pinMode(scl, OUTPUT);
  for (int i = 0; i < 9; i++) {
    digitalWrite(scl, HIGH); delayMicroseconds(5);
    digitalWrite(scl, LOW);  delayMicroseconds(5);
  }
}`,
        isAnswer: true,
        helpfulCount: 19,
        createdAtLabel: 'Dec 6, 2026',
      },
      {
        id: 'starter_ans_2',
        authorId: 'starter_eng_kenji',
        authorUsername: 'kenji_aero',
        authorDisplayName: 'Kenji Takahashi',
        body: 'Also verify your servo return ground does not pass through the sensor ground trace. Route servo GND straight back to the battery negative terminal in a star topology.',
        isAnswer: true,
        helpfulCount: 11,
        createdAtLabel: 'Dec 7, 2026',
      },
    ],
  },
  {
    id: 'starter_post_ann1',
    authorId: 'starter_eng_nila',
    authorUsername: 'nila_kinetics',
    authorDisplayName: 'Nila Rahman',
    kind: 'project_announcement',
    category: 'project_updates',
    title: 'Released full CAD & CAN-FD firmware documentation for Aurora-1 Quadruped',
    body: 'After six months of bench testing and broken carbon shins, our complete Aurora-1 case study is live on ZRobo Connect. Includes the full bill of materials, impedance torque control loop, and lessons learned from our first outdoor gravel test. Happy to answer questions or help teams remixing the actuator mount.',
    visibility: 'public',
    contentStatus: 'published',
    projectId: 'starter_proj_aurora',
    projectTitle: 'Aurora-1 Compact Carbon Quadruped',
    coverImageUrl: STUDIO_IMAGES.quadruped,
    isQuestion: false,
    solved: false,
    tags: ['quadruped', 'open-hardware', 'ros2'],
    likeCount: 68,
    commentCount: 1,
    createdAtLabel: 'Dec 4, 2026',
    isStarter: true,
    starterComments: [
      {
        id: 'starter_c_ann1',
        authorId: 'starter_eng_elena',
        authorUsername: 'elena_manipulators',
        authorDisplayName: 'Elena Lindqvist',
        body: 'The DMA double-buffering notes for CAN-FD are super helpful — bookmarking this for our next 6-axis joint controller.',
        isAnswer: false,
        helpfulCount: 6,
        createdAtLabel: 'Dec 5, 2026',
      },
    ],
  },
  {
    id: 'starter_post_q2',
    authorId: 'starter_eng_elena',
    authorUsername: 'elena_manipulators',
    authorDisplayName: 'Elena Lindqvist',
    kind: 'question',
    category: 'technical_help',
    title: 'Recommended open-source simulation workflow for validating 6-DOF inverse kinematics before CNC machining?',
    body: 'Our student team is migrating from legacy Gazebo Classic to Gazebo Harmonic with ROS 2 Jazzy. Looking for clean URDF-to-inertial validation tips so link mass matrices match real anodized 6061 aluminum parts closely enough to tune PID gains before cutting metal.',
    visibility: 'public',
    contentStatus: 'published',
    isQuestion: true,
    solved: false,
    tags: ['ros2', 'gazebo', 'urdf', 'simulation'],
    likeCount: 21,
    commentCount: 0,
    createdAtLabel: 'Dec 8, 2026',
    isStarter: true,
    starterComments: [],
  },
];

export const STARTER_EVENTS: OpportunityEvent[] = [
  {
    id: 'starter_evt_frc',
    slug: 'first-robotics-competition-2027',
    title: 'FIRST Robotics Competition — 2027 Season',
    organizer: 'FIRST (For Inspiration and Recognition of Science and Technology)',
    shortDescription:
      'International high-school robotics engineering challenge combining industrial-size robot design, autonomous software, and global regional qualifiers.',
    description:
      'Teams of high-school students design, program, and build industrial-scale robots under real engineering deadlines and compete in regional and district events worldwide. Check the official FIRST portal for exact regional calendars and team registration windows.',
    category: 'robotics_competition',
    country: 'Global / USA',
    region: 'Global',
    city: 'Multiple Cities Worldwide',
    format: 'offline',
    startsAt: '2027-01-09T15:00:00Z',
    endsAt: '2027-04-24T22:00:00Z',
    timezone: 'America/New_York',
    registrationOpensAt: '2026-09-15T00:00:00Z',
    registrationDeadline: '2027-01-05T23:59:00Z',
    registrationStatusOverride: '',
    eligibilityText: 'High school students (ages 14–18) forming school or community teams.',
    participation: 'team',
    registrationUrl: 'https://www.firstinspires.org/robotics/frc',
    officialSourceUrl: 'https://www.firstinspires.org/robotics/frc',
    coverImageUrl: STUDIO_IMAGES.arena,
    publicationStatus: 'published',
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-12-01',
    isPinned: true,
    isCancelled: false,
    createdBy: 'zrobo_staff',
    isStarter: true,
  },
  {
    id: 'starter_evt_robocup',
    slug: 'robocup-2027-international',
    title: 'RoboCup 2027 International Symposium & Leagues',
    organizer: 'RoboCup Federation',
    shortDescription:
      'Premier international research and student competition covering Rescue Robots, Autonomous Soccer, @Home service robotics, and RoboCupJunior.',
    description:
      'RoboCup brings together university research groups and student junior leagues to benchmark autonomous navigation, manipulation, and multi-agent coordination. Registration dates vary by league — verify qualification deadlines directly on RoboCup.org.',
    category: 'university_competition',
    country: 'Global',
    region: 'Global',
    city: 'Verify host city on official site',
    format: 'offline',
    startsAt: '2027-07-12T08:00:00Z',
    endsAt: '2027-07-18T18:00:00Z',
    timezone: 'UTC',
    registrationOpensAt: '',
    registrationDeadline: '',
    registrationStatusOverride: '',
    eligibilityText: 'University teams (Major Leagues) and pre-university students (RoboCupJunior).',
    participation: 'team',
    registrationUrl: 'https://www.robocup.org/',
    officialSourceUrl: 'https://www.robocup.org/',
    coverImageUrl: STUDIO_IMAGES.quadruped,
    publicationStatus: 'published',
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-12-02',
    isPinned: true,
    isCancelled: false,
    createdBy: 'zrobo_staff',
    isStarter: true,
  },
  {
    id: 'starter_evt_vex',
    slug: 'vex-robotics-world-championship-2027',
    title: 'VEX Robotics World Championship',
    organizer: 'Robotics Education & Competition Foundation',
    shortDescription:
      'Global robotics championship featuring VEX IQ, VEX V5, and VEX U university divisions with autonomous and driver-controlled engineering challenges.',
    description:
      'Students worldwide qualify through local and regional tournaments to showcase mechanical engineering notebooks, autonomous routines, and alliance strategy. Verify regional qualifier openings on the official RECF site.',
    category: 'robotics_competition',
    country: 'USA',
    region: 'North America',
    city: 'Dallas, TX',
    format: 'offline',
    startsAt: '2027-04-28T13:00:00Z',
    endsAt: '2027-05-06T22:00:00Z',
    timezone: 'America/Chicago',
    registrationOpensAt: '2026-10-01T00:00:00Z',
    registrationDeadline: '2027-03-15T23:59:00Z',
    registrationStatusOverride: '',
    eligibilityText: 'Elementary, middle, high school, and university (VEX U) teams.',
    participation: 'team',
    registrationUrl: 'https://www.vexrobotics.com/competition',
    officialSourceUrl: 'https://www.vexrobotics.com/competition',
    coverImageUrl: STUDIO_IMAGES.arm,
    publicationStatus: 'published',
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-11-28',
    isPinned: false,
    isCancelled: false,
    createdBy: 'zrobo_staff',
    isStarter: true,
  },
  {
    id: 'starter_evt_icra',
    slug: 'ieee-icra-2027-student-workshops',
    title: 'IEEE ICRA Student Competitions & Open Robotics Track',
    organizer: 'IEEE Robotics and Automation Society',
    shortDescription:
      'Flagship international conference on robotics and automation hosting student hardware challenges, manipulation benchmarks, and live technical workshops.',
    description:
      'IEEE ICRA convenes researchers and student engineers across autonomous drones, surgical manipulators, tactile sensing, and open-source simulation. Confirm paper and student competition deadlines via IEEE RAS.',
    category: 'engineering_conference',
    country: 'Global',
    region: 'Global',
    city: 'Hybrid / Official Venue',
    format: 'hybrid',
    startsAt: '2027-05-19T08:00:00Z',
    endsAt: '2027-05-23T18:00:00Z',
    timezone: 'UTC',
    registrationOpensAt: '2026-11-15T00:00:00Z',
    registrationDeadline: '2027-02-20T23:59:00Z',
    registrationStatusOverride: '',
    eligibilityText: 'Undergraduate, graduate, and independent robotics researchers.',
    participation: 'both',
    registrationUrl: 'https://www.ieee-ras.org/conferences-workshops/fully-sponsored/icra',
    officialSourceUrl: 'https://www.ieee-ras.org/conferences-workshops/fully-sponsored/icra',
    coverImageUrl: STUDIO_IMAGES.drone,
    publicationStatus: 'published',
    verificationStatus: 'verified',
    lastVerifiedAt: '2026-12-05',
    isPinned: false,
    isCancelled: false,
    createdBy: 'zrobo_staff',
    isStarter: true,
  },
];

export const STARTER_ARTICLES: EditorialArticle[] = [
  {
    id: 'starter_art_1',
    slug: 'designing-safe-high-current-battery-systems',
    title: 'Field Guide: Designing Safe High-Current LiPo & BMS Architectures for Student Robots',
    summary:
      'Practical guidelines on fusing, emergency-stop placement, wire gauge sizing, and thermal inspection before competition inspection tables.',
    body: `High-energy lithium-polymer batteries unlock impressive torque density on student rovers and quadrupeds, but they also represent the primary hardware safety hazard in every competition pit.

1. Place a physical, clearly marked Emergency Stop (E-Stop) switch and main fuse rated to 125% of continuous draw within 10 cm of the battery terminal. Never rely solely on a software MOSFET disable as a primary safety cutoff.

2. Separate high-current actuator ground returns from low-voltage logic and sensor grounds using a clean star-ground layout. Voltage drops across undersized return traces are the leading cause of brownouts and I2C lockups during actuator stalls.

3. Before every bench run, verify cell balance delta (<25 mV), inspect silicone insulation near carbon-fiber edges for abrasion, and keep a Class-D / sand containment kit nearby when charging LiPo packs.`,
    category: 'official_notice',
    authorLabel: 'ZRobo Engineering Editorial',
    coverImageUrl: STUDIO_IMAGES.pcb,
    sourceUrl: 'https://www.firstinspires.org/robotics/frc/safety',
    status: 'published',
    isFeatured: true,
    createdBy: 'zrobo_staff',
    publishedLabel: 'Dec 3, 2026',
    isStarter: true,
  },
  {
    id: 'starter_art_2',
    slug: 'student-robotics-teams-moving-to-ros2-jazzy',
    title: 'How University Robotics Teams Structure Reproducible ROS 2 Case Studies',
    summary:
      'Inside the documentation habits that turn weekend competition prototypes into enduring engineering portfolios.',
    body: `Across university robotics labs worldwide, the strongest student portfolios rarely focus only on a glamorous final demo video. Reviewers, competition judges, and peer builders consistently look for three artifacts:

- A clear problem statement and measurable target specification (mass budget, repeatability tolerance, control loop frequency).
- Honest failure logs explaining what broke under real load — from CAN-FD frame drops to 3D-printed bracket fatigue — alongside the exact engineering fix.
- Reproducible bill of materials and clean code snippets that allow another learner to remix the architecture safely.

Use ZRobo Connect's structured Documentation sections and immutable Documentation History snapshots whenever you hit a major hardware revision milestone.`,
    category: 'robotics_news',
    authorLabel: 'ZRobo Team',
    coverImageUrl: STUDIO_IMAGES.arena,
    sourceUrl: 'https://docs.ros.org/',
    status: 'published',
    isFeatured: false,
    createdBy: 'zrobo_staff',
    publishedLabel: 'Nov 27, 2026',
    isStarter: true,
  },
];
