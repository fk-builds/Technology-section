export type MachineId = 'injector' | 'scanner';

export interface MachineSpecItem {
  label: string;
  detail: string;
}

export interface MachineInfo {
  id: MachineId;
  index: string;
  title: string;
  shortTitle: string;
  category: string;
  summary: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  capabilities: string[];
  workflow: { step: string; title: string; detail: string }[];
  notes: MachineSpecItem[];
}

export const WORKSHOP_IMAGES = {
  injector: '/src/assets/images/injector_machine_studio_1797998671592.jpg',
  scanner: '/src/assets/images/diagnostic_scanner_studio_1797998670873.jpg',
  bay: '/src/assets/images/workshop_tuning_bay_1797998671030.jpg',
} as const;

export const MACHINES: Record<MachineId, MachineInfo> = {
  injector: {
    id: 'injector',
    index: '01',
    title: 'Injector & Spark Plug Cleaning and Testing Machine',
    shortTitle: 'Cleaning & Testing Machine',
    category: 'Fuel & Ignition Service Equipment',
    summary:
      'Dedicated benchtop cleaning and inspection station for automotive fuel injectors and spark plugs.',
    description:
      'Used directly during fuel-delivery and ignition maintenance at Shehzad Auto Tuning Workshop. The unit combines an ultrasonic cleaning basin, a four-cylinder graduated glass test rail for visual spray-pattern and flow comparison, and an integrated spark plug cleaning and testing bay.',
    imageUrl: WORKSHOP_IMAGES.injector,
    imageAlt:
      'Professional matte-black automotive injector and spark plug cleaning and testing machine with four clear graduated glass cylinders and spark plug test bay',
    capabilities: [
      'Ultrasonic deposit removal for fouled fuel injectors',
      'Side-by-side injector spray pattern and flow comparison inside graduated glass cylinders',
      'Leak and drip visual inspection under controlled benchtop rail pressure',
      'Dedicated spark plug cleaning and ignition spark observation bay',
      'On-unit pressure gauge monitoring and manual cycle control panel',
    ],
    workflow: [
      {
        step: '01',
        title: 'Benchtop Mounting',
        detail: 'Injectors are removed from the engine rail and seated into the test manifold above the graduated glass cylinders.',
      },
      {
        step: '02',
        title: 'Ultrasonic Cleaning',
        detail: 'Parts are immersed in the stainless steel ultrasonic basin to loosen internal carbon and fuel residue.',
      },
      {
        step: '03',
        title: 'Spray & Flow Observation',
        detail: 'Test cycles run through each injector so spray geometry, volume balance, and sealing can be inspected visually.',
      },
      {
        step: '04',
        title: 'Spark Plug Check',
        detail: 'Spark plugs are cleaned and placed in the dedicated testing bay to inspect spark consistency before refitting.',
      },
    ],
    notes: [
      {
        label: 'Primary Role',
        detail: 'Physical cleaning, visual testing, and servicing of fuel injectors and spark plugs',
      },
      {
        label: 'Test Observation',
        detail: 'Four clear glass graduated cylinders and integrated spark plug bay',
      },
      {
        label: 'Controls',
        detail: 'Analog pressure gauge, control panel display, and cycle switches',
      },
    ],
  },
  scanner: {
    id: 'scanner',
    index: '02',
    title: 'Professional Automotive Diagnostic Scanner',
    shortTitle: 'Diagnostic Scanner',
    category: 'Electronic Vehicle Diagnostics',
    summary:
      'Ruggedized tablet-style diagnostic interface used by technicians for computerized vehicle inspection and fault tracing.',
    description:
      'Connected directly to the vehicle diagnostic port during intake, troubleshooting, and post-service verification. The touchscreen tablet lets Shehzad Auto Tuning technicians inspect control modules, read and clear diagnostic trouble codes, and monitor live sensor signals to support accurate engine tuning and repair decisions.',
    imageUrl: WORKSHOP_IMAGES.scanner,
    imageAlt:
      'Professional ruggedized matte-black automotive diagnostic scanner tablet displaying a minimalist vehicle system schematic and waveform interface',
    capabilities: [
      'Computerized reading and clearing of vehicle diagnostic trouble codes',
      'Electronic system scanning across accessible engine and vehicle control modules',
      'Real-time sensor data observation and graphical waveform monitoring',
      'Pre-service fault identification and post-repair verification',
      'Workshop-grade ruggedized housing with integrated diagnostic interface connector',
    ],
    workflow: [
      {
        step: '01',
        title: 'Vehicle Connection',
        detail: 'The scanner interface links directly to the vehicle diagnostic port to establish electronic communication.',
      },
      {
        step: '02',
        title: 'System Scan',
        detail: 'Technicians run an automated check across supported control units to locate stored or active fault codes.',
      },
      {
        step: '03',
        title: 'Live Data Review',
        detail: 'Real-time sensor readings and waveforms are observed on the tablet screen during engine operation.',
      },
      {
        step: '04',
        title: 'Post-Service Verification',
        detail: 'Following injector, spark plug, or mechanical service, the scanner confirms system readiness and cleared faults.',
      },
    ],
    notes: [
      {
        label: 'Primary Role',
        detail: 'Computerized diagnostics, fault-code retrieval, and live data inspection',
      },
      {
        label: 'Form Factor',
        detail: 'Ruggedized portable tablet with elastomer corner bumpers and rear kickstand',
      },
      {
        label: 'Interface',
        detail: 'High-contrast touchscreen with dedicated vehicle diagnostic port housing',
      },
    ],
  },
};

export interface ComparisonRow {
  functionName: string;
  description: string;
  injectorRole: string;
  injectorSupported: 'primary' | 'secondary' | 'none';
  scannerRole: string;
  scannerSupported: 'primary' | 'secondary' | 'none';
}

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    functionName: 'Computerized vehicle diagnostics',
    description: 'Reading control modules, stored fault codes, and live electronic sensor signals.',
    injectorRole: 'Not performed by this unit',
    injectorSupported: 'none',
    scannerRole: 'Primary capability — full computerized scan & live data',
    scannerSupported: 'primary',
  },
  {
    functionName: 'Injector cleaning and testing',
    description: 'Ultrasonic deposit removal, spray-pattern observation, and flow comparison.',
    injectorRole: 'Primary capability — ultrasonic bath & 4-cylinder rail test',
    injectorSupported: 'primary',
    scannerRole: 'Electronic fault checks only (no physical cleaning)',
    scannerSupported: 'secondary',
  },
  {
    functionName: 'Spark plug cleaning',
    description: 'Dedicated cleaning and visual spark observation bay for ignition plugs.',
    injectorRole: 'Primary capability — dedicated spark plug bay',
    injectorSupported: 'primary',
    scannerRole: 'Ignition misfire code observation only',
    scannerSupported: 'secondary',
  },
  {
    functionName: 'Technical inspection and performance support',
    description: 'Diagnosing root causes before work and confirming clean operation afterward.',
    injectorRole: 'Physical fuel & ignition hardware verification',
    injectorSupported: 'primary',
    scannerRole: 'Electronic pre-service analysis & post-service checks',
    scannerSupported: 'primary',
  },
];

export interface ShowcaseBeat {
  id: string;
  machine: MachineId;
  range: [number, number];
  eyebrow: string;
  title: string;
  body: string;
  callouts: string[];
}

export interface HardwareHotspot {
  id: string;
  label: string;
  detail: string;
  x: number; // percentage
  y: number; // percentage
}

export const MACHINE_HOTSPOTS: Record<MachineId, HardwareHotspot[]> = {
  injector: [
    {
      id: 'rail',
      label: 'Fuel Rail Manifold',
      detail: 'Brushed aluminum rail holding up to four injectors securely for benchtop pressure testing.',
      x: 37,
      y: 20,
    },
    {
      id: 'cylinders',
      label: 'Graduated Glass Cylinders',
      detail: 'Clear vertical test tubes allowing direct side-by-side spray geometry and flow comparison.',
      x: 34,
      y: 41,
    },
    {
      id: 'gauge',
      label: 'Analog Pressure Gauge',
      detail: 'Direct mechanical readout for observing rail test pressure across inspection cycles.',
      x: 62,
      y: 18,
    },
    {
      id: 'basin',
      label: 'Ultrasonic Cleaning Basin',
      detail: 'Recessed stainless bath designed to loosen carbon and fuel deposits inside removed injectors.',
      x: 49,
      y: 68,
    },
    {
      id: 'spark-bay',
      label: 'Spark Plug Test Bay',
      detail: 'Dedicated station with protective acrylic shield for spark plug cleaning and spark observation.',
      x: 71,
      y: 48,
    },
  ],
  scanner: [
    {
      id: 'schematic',
      label: 'Vehicle Schematic Interface',
      detail: 'Structured on-screen view used to review accessible engine and control module systems.',
      x: 48,
      y: 35,
    },
    {
      id: 'waveform',
      label: 'Live Sensor Waveform Trace',
      detail: 'Real-time graphical trace supporting intake troubleshooting and post-service verification.',
      x: 56,
      y: 57,
    },
    {
      id: 'bumpers',
      label: 'Elastomer Shock Bumpers',
      detail: 'Heavy-duty workshop corner protection engineered for daily diagnostic bay handling.',
      x: 24,
      y: 28,
    },
    {
      id: 'controls',
      label: 'Tactile Hardware Bar',
      detail: 'Physical mode, power, and navigation keys beneath the glass screen for gloved operation.',
      x: 64,
      y: 74,
    },
  ],
};

export const SHOWCASE_BEATS: ShowcaseBeat[] = [
  {
    id: 'inj-reveal',
    machine: 'injector',
    range: [0, 0.16],
    eyebrow: '01 · Injector & Spark Plug Cleaning Machine',
    title: 'Hardware-level fuel and ignition care.',
    body: 'A dedicated benchtop unit engineered for direct physical inspection, cleaning, and testing of automotive fuel injectors and spark plugs.',
    callouts: ['Powder-coated steel chassis', 'Analog rail pressure gauge', 'Integrated control console'],
  },
  {
    id: 'inj-orbit',
    machine: 'injector',
    range: [0.16, 0.34],
    eyebrow: '01 · Graduated Test Station',
    title: 'Built around four visual test cylinders.',
    body: 'Each injector mounts directly above a graduated glass cylinder so spray pattern geometry, balance, and drip sealing can be inspected visually.',
    callouts: ['Graduated glass test cylinders', 'Brushed aluminum rail manifold', 'Braided supply lines'],
  },
  {
    id: 'inj-active',
    machine: 'injector',
    range: [0.34, 0.5],
    eyebrow: '01 · Cleaning & Ignition Bay',
    title: 'Ultrasonic deposit removal and spark check.',
    body: 'Combines an integrated stainless ultrasonic cleaning basin with a dedicated right-side spark plug testing bay under a protective shield.',
    callouts: ['Ultrasonic cleaning basin', 'Spark plug test bay', 'On-unit cycle controls'],
  },
  {
    id: 'scan-reveal',
    machine: 'scanner',
    range: [0.5, 0.67],
    eyebrow: '02 · Professional Automotive Diagnostic Scanner',
    title: 'Direct visibility into modern vehicle electronics.',
    body: 'A ruggedized tablet diagnostic scanner used to communicate with vehicle control units, read stored codes, and guide accurate workshop tuning.',
    callouts: ['Shock-absorbing elastomer bumpers', 'Machined display bezel', 'Recessed glass touchscreen'],
  },
  {
    id: 'scan-screen',
    machine: 'scanner',
    range: [0.67, 0.84],
    eyebrow: '02 · Diagnostic Interface',
    title: 'Structured vehicle system scanning.',
    body: 'Schematic views, live signal traces, and organized module checks help technicians isolate faults before and after mechanical servicing.',
    callouts: ['Control module scan view', 'Real-time waveform trace', 'Guided fault review'],
  },
  {
    id: 'scan-rear',
    machine: 'scanner',
    range: [0.84, 1.0],
    eyebrow: '02 · Workshop Durability',
    title: 'Built for daily diagnostic handling.',
    body: 'Compact tablet ergonomics with reinforced corner bumpers, physical tactile buttons, and dedicated vehicle port communication.',
    callouts: ['Reinforced corner protection', 'Tactile lower control bar', 'Portable bay ergonomics'],
  },
];
