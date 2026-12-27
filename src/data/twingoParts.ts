import { CameraPreset, PaintColorId, SystemDefinition, VehiclePart } from '../types/vehicle';

export const VEHICLE_INFO = {
  make: 'Renault',
  model: 'Twingo II (Phase 2)',
  year: 2012,
  chassisCode: 'CN0 / GN0',
  engineCode: 'D4F 770 / 772 (1.2 16V)',
  power: '75 hp (55 kW) @ 5,500 rpm',
  torque: '107 Nm @ 4,250 rpm',
  displacement: '1,149 cc Inline-4 16V SOHC',
  gearbox: 'JH1 5-Speed Manual (FWD)',
  dimensions: '3,687 × 1,654 × 1,470 mm',
  wheelbase: '2,367 mm',
  curbWeight: '~950 kg',
};

export const PAINT_OPTIONS: { id: PaintColorId; name: string; hex: string }[] = [
  { id: 'blue', name: 'Extreme Blue', hex: '#1d5fa7' },
  { id: 'red', name: 'Capsicum Red', hex: '#c82333' },
  { id: 'white', name: 'Glacier White', hex: '#e8edf2' },
  { id: 'slate', name: 'Graphite Grey', hex: '#38414e' },
];

export const SYSTEMS: SystemDefinition[] = [
  {
    id: 'body',
    name: 'Body & Exterior',
    shortName: 'Body',
    color: '#60a5fa',
    description: 'Phase 2 monocoque shell, bonnet, front bumper with split fogs, doors & tailgate.',
  },
  {
    id: 'engine',
    name: 'Engine (1.2 16V D4F)',
    shortName: 'Engine',
    color: '#f59e0b',
    description: '1,149 cc cast-iron block, 16V SOHC head, ignition, intake, oil & timing belt.',
  },
  {
    id: 'drivetrain',
    name: 'Gearbox & Drivetrain',
    shortName: 'Drivetrain',
    color: '#a78bfa',
    description: 'JH1 5-speed manual transaxle, front driveshafts, CV joints & engine mounts.',
  },
  {
    id: 'cooling',
    name: 'Cooling & Fuel',
    shortName: 'Cooling/Fuel',
    color: '#22d3ee',
    description: 'Front radiator & fan, Type D expansion circuit, thermostat & 40 L fuel tank.',
  },
  {
    id: 'brakes',
    name: 'Brakes & Wheels',
    shortName: 'Brakes',
    color: '#f43f5e',
    description: '259 mm vented front discs, 203 mm rear drums, servo/ABS & 4×100 wheels.',
  },
  {
    id: 'suspension',
    name: 'Suspension & Steering',
    shortName: 'Suspension',
    color: '#34d399',
    description: 'Front MacPherson struts, electric power steering (EPS) & rear torsion beam.',
  },
  {
    id: 'electrical',
    name: 'Electrical & Exhaust',
    shortName: 'Elec/Exhaust',
    color: '#fb923c',
    description: 'Low-profile L1 battery, alternator, starter, catalytic converter & exhaust line.',
  },
];

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'hero',
    label: '3/4 Workshop',
    position: [3.2, 1.85, 3.35],
    target: [0, 0.62, 0.05],
  },
  {
    id: 'engine',
    label: 'Engine Bay',
    position: [1.15, 1.55, 2.05],
    target: [0.02, 0.66, 1.12],
  },
  {
    id: 'front-brake',
    label: 'Front Suspension',
    position: [1.95, 0.65, 1.85],
    target: [0.62, 0.42, 1.14],
  },
  {
    id: 'underbody',
    label: 'Underbody / Exhaust',
    position: [2.2, 0.42, -0.4],
    target: [0, 0.34, -0.05],
  },
  {
    id: 'rear',
    label: 'Rear Axle & Drums',
    position: [-2.25, 1.05, -2.55],
    target: [0, 0.45, -1.12],
  },
  {
    id: 'top',
    label: 'Top X-Ray Plan',
    position: [0.01, 4.7, 0.2],
    target: [0, 0.5, 0],
  },
];

export const INITIAL_PARTS: VehiclePart[] = [
  // ======================== BODY & EXTERIOR ========================
  {
    id: 'body-shell',
    code: 'CN0-BDY-01',
    name: 'Monocoque Body Shell & Structural Frame',
    shortName: 'Body Shell',
    system: 'body',
    summary:
      'Galvanized steel 3-door hatchback unibody chassis (CN0/GN0) shared with Clio II architecture. Features reinforced sill jacking points and compact 2,367 mm wheelbase.',
    difficulty: 'Beginner',
    estimatedTime: 'Inspection: 15 min',
    serviceInterval: 'Inspect sills & underbody annually',
    anchor: [0, 0.92, -0.15],
    explodeOffset: [0, 1.15, 0],
    cameraOffset: [2.9, 1.2, 2.8],
    specs: {
      'Overall Length': '3,687 mm (Phase 2)',
      'Overall Width': '1,654 mm (excl. mirrors)',
      'Overall Height': '1,470 mm',
      Wheelbase: '2,367 mm',
      'Jacking Points': '4 reinforced pinch-weld notches along lower sills',
    },
    torqueSpecs: [
      { fastener: 'Front subframe to chassis bolts (M12)', value: '105 Nm' },
      { fastener: 'Rear axle beam bracket bolts', value: '62 Nm' },
    ],
    tools: ['2-post lift with rubber pads', 'Pinch-weld jack pad adapter', 'Inspection lamp'],
    commonFaults: [
      'Bent sill pinch welds from improper jack placement without rubber pads',
      'Blocked scuttle/cowl drains under windscreen causing cabin water ingress',
      'Surface rust on rear axle mounting pockets in salted-road climates',
    ],
    safetyWarnings: [
      'ALWAYS verify lift arms sit squarely on reinforced sill jacking points before raising vehicle.',
      'Never lift by the floorpan, fuel tank straps, or rear torsion beam center.',
    ],
    repairSteps: [
      {
        id: 'bs-1',
        title: 'Locate Reinforced Sill Jacking Marks',
        detail:
          'Find the stamped triangular arrows along the lower outer sill behind the front wheels and ahead of the rear wheels.',
      },
      {
        id: 'bs-2',
        title: 'Inspect Scuttle Water Drains',
        detail:
          'Clear leaves and debris beneath the wiper cowl grilles so rainwater drains freely instead of flooding the heater blower.',
      },
      {
        id: 'bs-3',
        title: 'Check Underbody Corrosion & Heat Shields',
        detail:
          'Tap exhaust heat shields and inspect rear chassis rails and sill plugs during every annual service.',
      },
    ],
    internNotes:
      'Shop rule: Put rubber pinch-weld blocks on the lift arms before raising any Twingo II — the thin sill lips fold easily if lifted steel-on-steel.',
    quiz: {
      question: 'Where should lift pads or axle stands be placed when raising a 2012 Twingo II?',
      options: [
        'Under the stamped reinforced sill jacking points with rubber pads',
        'Directly under the center of the rear torsion beam',
        'Under the alloy engine oil sump',
        'Against the floorpan seam near the exhaust pipe',
      ],
      correctIndex: 0,
      explanation:
        'Only use the reinforced sill jacking points (or subframe mounting points for stands) with rubber pads to prevent crushing the pinch weld or damaging components.',
    },
  },
  {
    id: 'bonnet-hood',
    code: 'CN0-BNT-02',
    name: 'Front Bonnet / Hood & Latch',
    shortName: 'Bonnet',
    system: 'body',
    summary:
      'Short, steeply sloped steel bonnet covering the compact D4F engine bay. Note the tight vertical clearance above the battery and intake plenum.',
    difficulty: 'Beginner',
    estimatedTime: '15–25 min (removal)',
    serviceInterval: 'Lubricate latch & hinges every service',
    anchor: [0, 0.94, 1.24],
    explodeOffset: [0, 1.05, 0.55],
    cameraOffset: [1.8, 1.05, 1.85],
    specs: {
      'Release Lever': 'Driver footwell (right/left depending on LHD/RHD)',
      'Secondary Safety Catch': 'Center-left under leading edge of bonnet',
      'Prop Rod': 'Manual steel stay rod clipped to front slam panel',
    },
    torqueSpecs: [
      { fastener: 'Bonnet hinge-to-bonnet bolts (M8)', value: '21 Nm' },
      { fastener: 'Bonnet latch bolts', value: '10 Nm' },
    ],
    tools: ['10 mm & 13 mm sockets', 'White lithium grease / PTFE spray', 'Paint marker (alignment)'],
    commonFaults: [
      'Sticky secondary safety latch due to road grime and lack of lubrication',
      'Stretched bonnet release cable requiring firmer pull',
      'Battery positive terminal shorting against bonnet underside if oversized 190mm battery is fitted!',
    ],
    safetyWarnings: [
      'Confirm the bonnet stay rod is seated fully in the yellow clip slot before working in the engine bay.',
    ],
    repairSteps: [
      {
        id: 'bn-1',
        title: 'Mark Hinge Alignment Before Loosening',
        detail: 'Trace around hinge plates with a paint pen so panel gaps align quickly on reassembly.',
      },
      {
        id: 'bn-2',
        title: 'Disconnect Washer Fluid Hose',
        detail: 'Unclip the windscreen washer tubing coupler near the right hinge before lifting the bonnet off.',
      },
      {
        id: 'bn-3',
        title: 'Lubricate Primary & Safety Latches',
        detail: 'Spray PTFE or white lithium grease into the latch jaws and verify smooth drop-shut engagement.',
      },
    ],
    internNotes:
      'Use the "Pop Bonnet" button in the top bar (or X-Ray mode) to inspect the D4F engine bay directly.',
    quiz: {
      question: 'Why is bonnet underside clearance a known workshop concern on the Twingo II?',
      options: [
        'Fitting a tall 190 mm battery instead of a low-profile 175 mm battery risks hitting the bonnet',
        'The radiator cap sits taller than the fenders',
        'The bonnet opens backwards from the windscreen',
        'The spare wheel is stored under the bonnet',
      ],
      correctIndex: 0,
      explanation:
        'The Twingo II requires a 175 mm low-profile L1 battery. A standard 190 mm battery can contact the bonnet underside.',
    },
  },
  {
    id: 'front-bumper',
    code: 'CN0-BMP-03',
    name: 'Phase 2 Front Bumper, Grille & Split Fog Lamps',
    shortName: 'Front Bumper',
    system: 'body',
    summary:
      'Signature 2012 Phase 2 facelifted front fascia with prominent Renault diamond badge, black upper grille bar, and twin round auxiliary/fog lamp pods.',
    difficulty: 'Beginner',
    estimatedTime: '25–35 min',
    serviceInterval: 'Remove for headlamp or radiator service',
    anchor: [0, 0.5, 1.72],
    explodeOffset: [0, -0.05, 0.95],
    cameraOffset: [1.6, 0.6, 1.8],
    specs: {
      'Main Headlamp Bulb': 'H4 (dual filament dipped/main beam)',
      'Round Auxiliary Lamp': 'H11 / H16 fog light (Phase 2)',
      'Fastener Type': 'T20/T30 Torx screws + plastic arch push-clips',
    },
    torqueSpecs: [
      { fastener: 'Bumper upper slam-panel bolts', value: '8 Nm' },
      { fastener: 'Headlamp mounting bolts (3× M6)', value: '8 Nm' },
    ],
    tools: ['T20 & T30 Torx drivers', '10 mm socket', 'Trim clip pry tool', 'Blanket/mat for paint'],
    commonFaults: [
      'Broken wing-to-bumper plastic side clips from kerb scrapes',
      'Corroded front fog lamp connectors due to road spray',
      'Headlamp replacement often easiest by loosening top bumper edge for access',
    ],
    safetyWarnings: [
      'Place a padded mat under the front end before unclipping the bumper to avoid scratching the paint.',
      'Disconnect the front fog lamp loom plug before pulling the bumper completely away.',
    ],
    repairSteps: [
      {
        id: 'fb-1',
        title: 'Remove Upper Grille Clips & Bolts',
        detail: 'Open the bonnet and remove the 4 upper T30 Torx bolts along the slam panel.',
      },
      {
        id: 'fb-2',
        title: 'Release Wheel Arch Liners & Undertray',
        detail:
          'Turn front wheels for clearance, pull back the front arch liners, and remove the vertical 10 mm bumper-to-wing bolts on both sides plus lower undertray screws.',
      },
      {
        id: 'fb-3',
        title: 'Unclip Sides & Unplug Fog Harness',
        detail:
          'Pull the bumper corners firmly outward from the wing brackets, slide forward, and unplug the fog lamp wiring connector on the left side.',
      },
    ],
    internNotes:
      'The 2012 Phase 2 facelift is immediately recognizable by the two round auxiliary lights right below the main headlights!',
    quiz: {
      question: 'Before pulling the front bumper completely off the car, what must you disconnect?',
      options: [
        'The front fog lamp wiring harness connector',
        'The engine ECU main plug',
        'The brake fluid level sensor',
        'The coolant expansion tank hose',
      ],
      correctIndex: 0,
      explanation:
        'The front fog light loom runs inside the bumper cover; unplugging the main harness connector prevents tearing the wires.',
    },
  },
  {
    id: 'tailgate-hatch',
    code: 'CN0-TLG-04',
    name: 'Rear Tailgate, Gas Struts & Split Tail Lamps',
    shortName: 'Tailgate',
    system: 'body',
    summary:
      'Upright 2012 Phase 2 rear hatch featuring split tail light clusters (inner reverse/fog sections mounted on the hatch itself) and twin gas struts.',
    difficulty: 'Beginner',
    estimatedTime: '20 min',
    serviceInterval: 'Check gas struts & wiring boot periodically',
    anchor: [0, 0.88, -1.68],
    explodeOffset: [0, 0.35, -0.95],
    cameraOffset: [-1.8, 0.8, -1.9],
    specs: {
      'Tailgate Lamp Style': 'Phase 2 split two-piece clusters',
      'Gas Strut Force': '~420–450 N (replace in pairs)',
      'Rear Wiper Blade': '300 mm (12 inch)',
    },
    torqueSpecs: [
      { fastener: 'Tailgate hinge bolts', value: '21 Nm' },
      { fastener: 'Rear wiper arm nut', value: '12 Nm' },
    ],
    tools: ['Small flat screwdriver (strut C-clips)', 'T20 Torx driver', '13 mm socket'],
    commonFaults: [
      'Broken wires inside the rubber accordion loom boot at top of tailgate (causes rear wiper or boot lock failure)',
      'Weak gas struts dropping the hatch in cold weather',
      'Water ingress into boot release microswitch button',
    ],
    safetyWarnings: [
      'Always prop the tailgate securely with a broom handle or helper before unclipping either gas strut.',
    ],
    repairSteps: [
      {
        id: 'tg-1',
        title: 'Inspect Rubber Wiring Boot',
        detail:
          'Pull back the top-left rubber conduit between roof and hatch to inspect for cracked insulation on rear wiper/lock wires.',
      },
      {
        id: 'tg-2',
        title: 'Replace Gas Struts in Pairs',
        detail:
          'Support the hatch, pry the retaining metal clips slightly outward with a small flat driver, pop off the old strut, and snap the new one onto the ball studs.',
      },
    ],
    internNotes:
      'When a Twingo boot switch or rear wiper stops working intermittently, check the rubber wiring gaiter at the top hinge FIRST!',
    quiz: {
      question: 'What is the most common cause of a dead rear wiper and boot release on a Twingo II?',
      options: [
        'Chafed or broken wires inside the top tailgate rubber wiring conduit',
        'A blown starter motor fuse',
        'Low brake fluid level',
        'Worn rear brake shoes',
      ],
      correctIndex: 0,
      explanation:
        'Repeated opening and closing fatigues the copper wires flexing inside the upper tailgate rubber loom boot.',
    },
  },

  // ======================== ENGINE (1.2 16V D4F) ========================
  {
    id: 'engine-block',
    code: 'D4F-770-BLK',
    name: 'D4F 1.2 16V Engine Block & Oil Sump',
    shortName: 'D4F Block',
    system: 'engine',
    summary:
      'Compact 1,149 cc cast-iron inline-4 block (69 mm bore × 76.8 mm stroke) mounted transversely. Uses Renault’s signature 8 mm square sump drain plug.',
    difficulty: 'Intermediate',
    estimatedTime: '30 min (oil service)',
    serviceInterval: 'Oil & filter: 15,000 km / 1 year (shop ideal: 10,000 km)',
    anchor: [0.16, 0.56, 1.15],
    explodeOffset: [0.22, 0.38, 0.25],
    cameraOffset: [1.35, 0.75, 1.45],
    specs: {
      'Engine Code': 'D4F 770 / 772 (1.2 16V)',
      Displacement: '1,149 cc (4-cyl inline)',
      'Power / Torque': '75 hp @ 5,500 rpm / 107 Nm @ 4,250 rpm',
      'Oil Capacity': '4.0 L (approx. 3.8–4.0 L with filter)',
      'Oil Spec': '5W-30 or 5W-40 Renault RN0700 (ACEA A3/B4)',
      'Drain Plug Tool': '8 mm square male sump key',
    },
    torqueSpecs: [
      { fastener: 'Oil sump drain plug (with new crush washer)', value: '20 Nm', note: 'Always fit new copper/rubber-bonded washer' },
      { fastener: 'Oil pan perimeter bolts (M6)', value: '12 Nm' },
      { fastener: 'Crankshaft main bearing caps', value: '25 Nm + 47°' },
    ],
    tools: ['8 mm square Renault sump key', 'Torque wrench (10–60 Nm)', 'Drain pan (6 L+)', 'Funnel & dipstick rag'],
    commonFaults: [
      'Rounded sump plug from interns trying to use a wrong-size hex/Allen key instead of an 8 mm square key',
      'Sump gasket weeping oil around perimeter bolts',
      'Crankshaft position sensor (TDC sensor) on bellhousing causing hot non-start',
    ],
    safetyWarnings: [
      'Warm oil drains better, but hot oil (>70°C) can scald skin — wear nitrile gloves and safety glasses.',
      'Never overtighten the sump plug past 20 Nm or you risk stripping the pan threads.',
    ],
    repairSteps: [
      {
        id: 'eb-1',
        title: 'Warm Engine Slightly & Loosen Oil Filler Cap',
        detail: 'Run engine 3 minutes to thin oil, shut off, lift car safely, and loosen the yellow oil filler cap on top.',
      },
      {
        id: 'eb-2',
        title: 'Drain Engine Oil Using 8 mm Square Key',
        detail:
          'Insert a true 8 mm square drain key fully into the sump plug, crack loose, and let the ~4.0 L of oil drain completely into the catch pan.',
      },
      {
        id: 'eb-3',
        title: 'Install New Crush Washer & Torque Plug',
        detail: 'Clean sump face, fit a brand-new 16 mm sealing washer, and torque drain plug to exactly 20 Nm.',
      },
      {
        id: 'eb-4',
        title: 'Refill with 5W-40 RN0700 & Check Dipstick',
        detail:
          'Pour 3.6 L first, start engine for 15 seconds until oil light extinguishes, wait 5 minutes on level ground, and top up to Max (~3.8–4.0 L total).',
      },
    ],
    internNotes:
      'MEMORIZE THIS: Renault uses an 8 mm SQUARE sump plug key — never jam a Torx or Allen bit into it! Fill with RN0700 5W-30 or 5W-40 (~4.0 L).',
    quiz: {
      question: 'What tool and torque specification are used for the D4F oil sump drain plug?',
      options: [
        '8 mm square key, torqued to 20 Nm',
        '17 mm hex socket, torqued to 45 Nm',
        'T45 Torx bit, torqued to 35 Nm',
        '10 mm Allen hex, torqued to 55 Nm',
      ],
      correctIndex: 0,
      explanation:
        'Renault D4F sumps use an 8 mm square internal drive plug torqued to 20 Nm with a fresh crush washer.',
    },
  },
  {
    id: 'cylinder-head',
    code: 'D4F-770-CLH',
    name: '16-Valve SOHC Cylinder Head & Intake Plenum',
    shortName: 'Cylinder Head',
    system: 'engine',
    summary:
      'Aluminum 16-valve single-overhead-cam cylinder head using roller rocker arms (manually adjustable valve clearances!) topped by a composite wrap-over intake manifold.',
    difficulty: 'Advanced',
    estimatedTime: '1.5 hrs (rocker cover / valve lash)',
    serviceInterval: 'Check valve clearances every 60,000–90,000 km if noisy',
    anchor: [0.16, 0.77, 1.15],
    explodeOffset: [0.22, 0.82, 0.25],
    cameraOffset: [1.15, 0.7, 1.3],
    specs: {
      Valvetrain: 'SOHC 16-valve with roller rockers (1 camshaft)',
      'Intake Valve Clearance (Cold)': '0.10 – 0.17 mm (check cam lobe notch spec)',
      'Exhaust Valve Clearance (Cold)': '0.20 – 0.27 mm (check cam lobe notch spec)',
      'Firing Order': '1 - 3 - 4 - 2 (Cyl 1 is flywheel/gearbox side on Renault!)',
      'Intake Manifold': 'Thermoplastic wrap-over plenum with O-ring seals',
    },
    torqueSpecs: [
      { fastener: 'Intake plenum bolts (M6)', value: '10 Nm', note: 'Tighten in spiral sequence from center' },
      { fastener: 'Rocker/cam cover bolts', value: '12 Nm' },
      { fastener: 'Cylinder head bolts (new stretch bolts)', value: '20 Nm + 230° (±6°)' },
    ],
    tools: ['8 mm & 10 mm sockets', 'Feeler gauge set', 'Torque wrench', 'New plenum O-ring seal kit'],
    commonFaults: [
      'Tapping top-end noise or rough cold idle caused by tight/loose mechanical valve clearances',
      'Vacuum leaks from hardened rubber O-ring seals under the composite intake plenum',
      'Oil sweating into deep spark plug wells from rocker cover gasket',
    ],
    safetyWarnings: [
      'CRITICAL RENAULT RULE: Cylinder #1 is at the FLYWHEEL (gearbox) end — the exact opposite of most German/Japanese engines!',
      'Stuff clean lint-free rags into open intake ports immediately after lifting the plenum so no bolt can drop into a cylinder.',
    ],
    repairSteps: [
      {
        id: 'ch-1',
        title: 'Disconnect Battery & Remove Air Ducting',
        detail: 'Unclip the intake airbox duct, MAP sensor connector, and breather hose from the top plenum.',
      },
      {
        id: 'ch-2',
        title: 'Unbolt Composite Intake Plenum',
        detail: 'Loosen the plenum mounting bolts evenly and lift the manifold upward to access the rocker cover and deep plug wells.',
      },
      {
        id: 'ch-3',
        title: 'Inspect Rocker Gasket & Plenum Seals',
        detail:
          'Check the 4 orange/black manifold runner gaskets for flattening or cracking; replace whenever the plenum is removed.',
      },
    ],
    internNotes:
      'Huge Renault trivia for your training log: Cylinder #1 is on the GEARBOX side, and Cylinder #4 is on the TIMING BELT side!',
    quiz: {
      question: 'On a Renault D4F engine, which end of the engine is Cylinder #1 located on?',
      options: [
        'The flywheel / gearbox side (opposite the timing belt)',
        'The timing belt side',
        'Always the passenger side',
        'In the center of the block',
      ],
      correctIndex: 0,
      explanation:
        'Renault numbers cylinders starting from the flywheel (gearbox) side: Cyl 1 is next to the JH1 gearbox, Cyl 4 is next to the timing belt.',
    },
  },
  {
    id: 'ignition-system',
    code: 'D4F-IGN-04',
    name: 'Ignition Coil Pack, HT Leads & M12 Spark Plugs',
    shortName: 'Ignition & Plugs',
    system: 'engine',
    summary:
      'Wasted-spark coil block with integrated or detachable long HT boots feeding four deep-recessed narrow M12 spark plugs down narrow cylinder head tubes.',
    difficulty: 'Beginner',
    estimatedTime: '30–40 min',
    serviceInterval: 'Spark plugs every 60,000 km (or 4 years)',
    anchor: [0.16, 0.86, 1.07],
    explodeOffset: [0.22, 1.18, 0.05],
    cameraOffset: [1.05, 0.7, 1.15],
    specs: {
      'Spark Plug Thread': 'M12 × 1.25 (narrow body)',
      'Socket Size': '14 mm deep thin-wall magnetic/rubber-insert socket (some variants 16 mm)',
      'Electrode Gap': '0.7 – 0.9 mm (pre-gapped OEM e.g. NGK LZKAR7A / Champion REA8MCL)',
      'Ignition Type': 'Wasted-spark single coil block (1-4 and 2-3 paired)',
    },
    torqueSpecs: [
      { fastener: 'Spark plugs (M12, dry threads, cold engine)', value: '20 – 25 Nm', note: 'Max 27 Nm — never grease threads' },
      { fastener: 'Ignition coil pack bolts', value: '10 Nm' },
    ],
    tools: ['14 mm thin-wall deep spark plug socket', '250 mm extension bar', 'Compressed air duster', 'Torque wrench'],
    commonFaults: [
      'P0300–P0304 misfire codes under load caused by cracked HT lead boots or failing coil block',
      'Water or oil pooling in the deep plug wells causing tracking/arcing',
      'Standard thick-wall sockets jamming in the narrow D4F spark plug wells',
    ],
    safetyWarnings: [
      'ALWAYS blow out the deep spark plug wells with compressed air BEFORE loosening plugs so grit cannot fall into the cylinders!',
      'Only remove spark plugs when the aluminum cylinder head is cool to avoid galling threads.',
    ],
    repairSteps: [
      {
        id: 'ig-1',
        title: 'Pull HT Boots & Blow Out Plug Wells',
        detail:
          'Pull the 4 long rubber plug boots straight up (note cylinder order 1-2-3-4 from gearbox side) and blast compressed air down each tube.',
      },
      {
        id: 'ig-2',
        title: 'Extract M12 Plugs with Thin-Wall 14 mm Socket',
        detail:
          'Lower a 14 mm thin-wall plug socket on a long extension, unscrew carefully, and inspect electrode color (tan = healthy, wet black = misfire/rich).',
      },
      {
        id: 'ig-3',
        title: 'Thread New Plugs By Hand & Torque',
        detail:
          'Lower new plugs gently (never drop them into the well or you will close the electrode gap!), hand-thread until seated, then torque to 20–25 Nm.',
      },
    ],
    internNotes:
      'Never drop a new spark plug straight down the deep D4F tube — the impact bends the ground electrode shut! Lower it gently inside a magnetic/rubber plug socket.',
    quiz: {
      question: 'What MUST you do before unscrewing the deeply recessed D4F spark plugs?',
      options: [
        'Blow debris out of the deep plug wells with compressed air',
        'Spray WD-40 into the combustion chamber',
        'Heat the engine to 95°C first',
        'Remove the timing belt cover',
      ],
      correctIndex: 0,
      explanation:
        'Grit collects at the bottom of the deep D4F plug tubes and will fall straight onto the piston crown if not blown clean first.',
    },
  },
  {
    id: 'timing-belt-kit',
    code: 'D4F-TMB-05',
    name: 'Timing Belt, Tensioner & Water Pump Assembly',
    shortName: 'Timing Belt Kit',
    system: 'engine',
    summary:
      'Toothed rubber timing belt driving the camshaft and mechanical water pump on the right (offside) end of the engine. The D4F is an INTERFERENCE engine.',
    difficulty: 'Advanced',
    estimatedTime: '3.0 – 4.0 hrs',
    serviceInterval: '120,000 km or 5–6 years (shop recommends 90,000 km / 5 yrs)',
    anchor: [0.46, 0.58, 1.15],
    explodeOffset: [0.85, 0.42, 0.28],
    cameraOffset: [1.35, 0.65, 1.3],
    specs: {
      'Engine Interference': 'YES — belt failure bends valves!',
      'Kit Contents': 'Toothed belt, mechanical eccentric tensioner, water pump + gasket',
      'Locking Pin': 'TDC crankshaft locking pin (Mot. 1489 / M8 timing hole)',
      'Rotation Check': 'Always hand-rotate crankshaft 2 full turns (720°) clockwise',
    },
    torqueSpecs: [
      { fastener: 'Crankshaft accessory pulley bolt (NEW bolt!)', value: '40 Nm + 70° (±5°)', note: 'One-time-use stretch bolt' },
      { fastener: 'Timing belt tensioner roller nut', value: '24 Nm' },
      { fastener: 'Water pump bolts (M6)', value: '10 Nm' },
      { fastener: 'Upper right engine mount bolts', value: '62 Nm' },
    ],
    tools: ['Renault TDC pin (Mot. 1489)', 'Engine support jack with wooden block', 'Angle torque gauge', '16/18 mm sockets & Torx set'],
    commonFaults: [
      'Seized water pump bearing shredding the timing belt',
      'Coolant weeping from water pump weep hole onto timing belt',
      'Reusing the single-use crankshaft pulley bolt causing pulley slip',
    ],
    safetyWarnings: [
      'INTERFERENCE ENGINE: Never turn the camshaft or crankshaft independently once the belt is removed.',
      'Always turn the engine by hand 2 complete revolutions (720°) and re-verify timing marks BEFORE cranking the starter!',
    ],
    repairSteps: [
      {
        id: 'tb-1',
        title: 'Support Sump & Remove Upper Right Engine Mount',
        detail:
          'Place a padded jack under the oil pan, remove right front wheel and arch liner, remove auxiliary belt, then unbolt the top right hydraulic engine mount.',
      },
      {
        id: 'tb-2',
        title: 'Set Engine to TDC & Remove Covers',
        detail:
          'Align camshaft pulley mark with upper cover notch and lock crankshaft at TDC before removing the crank pulley bolt and plastic timing covers.',
      },
      {
        id: 'tb-3',
        title: 'Replace Water Pump, Tensioner & Belt',
        detail:
          'Drain coolant, replace water pump with a clean mating surface, install new tensioner, route belt with tight side on the front/non-tensioner run, align tensioner pointer, and torque nut to 24 Nm.',
      },
      {
        id: 'tb-4',
        title: '720° Hand-Turn Verification',
        detail:
          'Fit a NEW crank pulley bolt (40 Nm + 70°), rotate crank clockwise two full turns by hand to confirm zero valve contact and spot-on marks, then refill & bleed Type D coolant.',
      },
    ],
    internNotes:
      'Golden shop rule: NEVER quote a timing belt on a D4F without also replacing the water pump, tensioner, and crank pulley stretch bolt.',
    quiz: {
      question: 'What is the torque specification for the timing belt tensioner nut and crank pulley bolt on the D4F?',
      options: [
        'Tensioner nut: 24 Nm; Crank pulley bolt: 40 Nm + 70°',
        'Tensioner nut: 60 Nm; Crank pulley bolt: 100 Nm',
        'Tensioner nut: 10 Nm; Crank pulley bolt: 25 Nm',
        'Tensioner nut: 45 Nm; Crank pulley bolt: 80 Nm',
      ],
      correctIndex: 0,
      explanation:
        'Torque the tensioner roller nut to 24 Nm and ALWAYS install a new crankshaft pulley bolt torqued to 40 Nm + 70° (±5°).',
    },
  },
  {
    id: 'air-intake-filter',
    code: 'D4F-AIR-06',
    name: 'Air Filter Box, Duct & Motorized Throttle Body',
    shortName: 'Air Intake',
    system: 'engine',
    summary:
      'Engine air cleaner housing feeding clean air into the drive-by-wire electronic throttle body mounted behind the intake plenum.',
    difficulty: 'Beginner',
    estimatedTime: '15–20 min',
    serviceInterval: 'Replace paper air filter every 30,000 km / 2 years',
    anchor: [-0.04, 0.85, 1.34],
    explodeOffset: [-0.15, 0.95, 0.65],
    cameraOffset: [1.1, 0.7, 1.2],
    specs: {
      'Throttle Type': 'Electronic drive-by-wire (DBW) butterfly',
      'Filter Element': 'Pleated dry paper panel/cartridge element',
      'Load Sensing': 'MAP (Manifold Absolute Pressure) + IAT sensor (no MAF)',
    },
    torqueSpecs: [
      { fastener: 'Throttle body mounting bolts', value: '10 Nm' },
      { fastener: 'Airbox housing screws', value: '5 Nm (snug)' },
    ],
    tools: ['T20 Torx driver', 'Throttle body cleaner spray', 'Lint-free cloth', 'Vacuum cleaner'],
    commonFaults: [
      'Carbon buildup around throttle butterfly edge causing hunting or stalling at idle',
      'Cracked rubber intake resonator pipe letting unfiltered air bypass filter',
      'Oil vapor residue from crankcase breather coating the throttle bore',
    ],
    safetyWarnings: [
      'Do not force the electronic throttle butterfly plate open violently with metal tools — use a clean cloth and carb/throttle cleaner gently.',
    ],
    repairSteps: [
      {
        id: 'af-1',
        title: 'Open Airbox & Vacuum Lower Housing',
        detail: 'Unscrew the T20 screws / clips on the air filter housing, lift out the old element, and vacuum leaves/sand from the bottom tray.',
      },
      {
        id: 'af-2',
        title: 'Inspect & Clean Throttle Body Bore',
        detail:
          'Check behind the intake elbow for black carbon rings around the butterfly edge; clean with throttle cleaner on a microfiber cloth if idle has been erratic.',
      },
    ],
    internNotes:
      'Great first job for day-one interns: hold the old air filter up to a workshop drop light — if light cannot pass through the pleats, it is overdue.',
    quiz: {
      question: 'What symptom commonly appears when carbon builds up around the D4F electronic throttle butterfly?',
      options: [
        'Hunting, rough, or stalling idle speed',
        'Front brake pedal pulsation',
        'Rear drum squealing',
        'Battery overcharging at 18V',
      ],
      correctIndex: 0,
      explanation:
        'Carbon restricts the tiny idle air gap around the closed butterfly plate, causing unstable or stalling idle.',
    },
  },
  {
    id: 'oil-filter-dipstick',
    code: 'D4F-OIL-07',
    name: 'Oil Filter Housing & Dipstick Assembly',
    shortName: 'Oil Filter',
    system: 'engine',
    summary:
      'Compact spin-on (or cartridge depending on exact D4F build date) engine oil filter mounted on the front/lower block alongside the engine oil level dipstick.',
    difficulty: 'Beginner',
    estimatedTime: '15 min (during oil change)',
    serviceInterval: 'Every oil change (10,000–15,000 km / 1 yr)',
    anchor: [0.24, 0.48, 1.32],
    explodeOffset: [0.42, 0.05, 0.65],
    cameraOffset: [1.1, 0.45, 1.25],
    specs: {
      'Filter Style': 'Spin-on canister (e.g. Purflux LS932 / Mann W66) or cartridge',
      'Sealing Prep': 'Smear thin film of fresh engine oil on rubber O-ring',
      Tightening: 'Hand-tight + 3/4 turn after gasket contact (~15–18 Nm)',
    },
    torqueSpecs: [
      { fastener: 'Spin-on oil filter', value: 'Hand-tight + 3/4 turn (~16 Nm)', note: 'NEVER use a wrench to tighten a spin-on filter!' },
    ],
    tools: ['66 mm / strap oil filter wrench (removal only)', 'Shop rags', 'Brake cleaner spray'],
    commonFaults: [
      'Double-gasket leak when old rubber ring stays stuck to engine block',
      'Overtightened filter crushed by previous mechanic using a wrench during installation',
    ],
    safetyWarnings: [
      'ALWAYS check that the old rubber gasket came off with the old filter — double-gasketing blows out all 4 L of oil within seconds of startup!',
    ],
    repairSteps: [
      {
        id: 'of-1',
        title: 'Remove Old Filter & Verify Old Gasket',
        detail: 'Crack the filter loose over a catch tray, spin off, and wipe the block mounting boss spotless while confirming no old gasket remains.',
      },
      {
        id: 'of-2',
        title: 'Lubricate New O-Ring & Hand-Tighten',
        detail: 'Coat the new rubber seal with clean 5W-40 oil, spin on until gasket touches, then turn 3/4 turn firmly by hand only.',
      },
    ],
    internNotes:
      'Always write the date & mileage on the new oil filter with a paint pen so the next technician knows its history at a glance.',
    quiz: {
      question: 'What catastrophic mistake happens if the old oil filter rubber gasket stays stuck to the engine block?',
      options: [
        'Double-gasketing causes immediate high-pressure oil blowout at startup',
        'The coolant mixes with the gearbox oil',
        'The alternator stops charging',
        'The spark plugs foul instantly',
      ],
      correctIndex: 0,
      explanation:
        'Two rubber seals stacked together cannot hold oil pressure and will blow out immediately when the engine starts.',
    },
  },

  // ======================== DRIVETRAIN & TRANSMISSION ========================
  {
    id: 'jh1-gearbox',
    code: 'JH1-TRN-08',
    name: 'JH1 5-Speed Manual Gearbox & Clutch',
    shortName: 'JH1 Gearbox',
    system: 'drivetrain',
    summary:
      'Lightweight aluminum-cased Renault JH1 5-speed manual transaxle with cable shifter and single-plate dry friction clutch.',
    difficulty: 'Advanced',
    estimatedTime: '4.5 hrs (clutch) / 30 min (gearbox oil)',
    serviceInterval: 'Inspect level every 60,000 km; change oil every 100,000 km',
    anchor: [-0.26, 0.52, 1.15],
    explodeOffset: [-0.72, 0.25, 0.25],
    cameraOffset: [-1.4, 0.6, 1.4],
    specs: {
      'Gearbox Code': 'JH1 (5-speed manual, FWD)',
      'Oil Capacity': '~2.8 L (2.5–2.8 L to level plug)',
      'Oil Spec': '75W-80 API GL-4 (Elf Tranself NFJ / NFX — brass-synchro safe!)',
      'Fill Plug': 'Plastic wing-nut level/fill plug on front face of casing',
    },
    torqueSpecs: [
      { fastener: 'Gearbox drain plug (8 mm square)', value: '25 Nm' },
      { fastener: 'Bellhousing-to-engine bolts (M10)', value: '44 Nm' },
      { fastener: 'Clutch pressure plate bolts (M7/M8)', value: '20 Nm' },
    ],
    tools: ['8 mm square sump key', 'Oil transfer syringe / gravity funnel + hose', 'Clutch alignment tool'],
    commonFaults: [
      'Crunchy 2nd or reverse gear caused by using GL-5 oil instead of brass-safe GL-4 75W-80',
      'Leaking left inner driveshaft tripod boot (the left boot actually seals the gearbox oil on Renault JH boxes!)',
      'Worn clutch release bearing whining when pedal is depressed',
    ],
    safetyWarnings: [
      'CRITICAL: On Renault JH1 gearboxes, removing the LEFT driveshaft drains the gearbox oil! Always place a catch pan underneath first.',
      'Always remove the FILL plug BEFORE removing the drain plug so you never get stranded with an empty box you cannot refill.',
    ],
    repairSteps: [
      {
        id: 'gb-1',
        title: 'Crack Plastic Fill/Level Plug First',
        detail: 'Locate the plastic wing-nut fill plug on the front face of the JH1 gearbox and unscrew it before draining.',
      },
      {
        id: 'gb-2',
        title: 'Drain & Refill with GL-4 75W-80',
        detail:
          'Drain via the bottom 8 mm square plug, fit a fresh sealing washer (25 Nm), and fill through the side level hole until oil just trickles out (~2.8 L).',
      },
    ],
    internNotes:
      'Huge Renault quirk: the LEFT driveshaft inner rubber boot holds the gearbox oil in! If that boot tears, the gearbox can run dry quickly.',
    quiz: {
      question: 'What happens if you pull the LEFT driveshaft out of a Renault JH1 gearbox without draining it first?',
      options: [
        'All the gearbox oil pours out onto the workshop floor',
        'Engine coolant leaks out',
        'Nothing — both sides have dry flange bolts',
        'Brake fluid drains out',
      ],
      correctIndex: 0,
      explanation:
        'On Renault JH1/JH3 gearboxes, the left inner CV boot bolts directly to the differential housing and acts as the gearbox oil seal.',
    },
  },
  {
    id: 'driveshafts-cv',
    code: 'CN0-DRV-09',
    name: 'Front Driveshafts & CV Joints (L/R)',
    shortName: 'Driveshafts',
    system: 'drivetrain',
    summary:
      'Unequal-length front half-shafts transferring torque from the JH1 differential to the front wheel hubs via constant-velocity (CV) joints.',
    difficulty: 'Intermediate',
    estimatedTime: '1.0 – 1.5 hrs per side',
    serviceInterval: 'Inspect CV rubber boots at every service',
    anchor: [0.0, 0.36, 1.14],
    explodeOffset: [0.0, -0.35, 0.42],
    cameraOffset: [1.55, 0.45, 1.55],
    specs: {
      'Hub Nut Size': '30 mm (12-point or 6-point depending on hub nut)',
      'Left Inner Seal': 'Wet 3-bolt flange rubber boot (seals gearbox oil)',
      'Right Inner Joint': 'Roll-pin or splined slip shaft into gearbox',
    },
    torqueSpecs: [
      { fastener: 'Front hub driveshaft nut (NEW lock nut)', value: '280 Nm', note: 'Torque with wheel on ground or hub locked!' },
      { fastener: 'Left inner boot 3-bolt flange (M6)', value: '25 Nm' },
    ],
    tools: ['30 mm deep impact socket', '1/2" breaker bar & 300 Nm torque wrench', 'Ball joint separator', 'CV boot band pliers'],
    commonFaults: [
      'Clicking noise on full-lock turns caused by worn outer CV joint after boot splits',
      'Grease splattered inside front wheel rim from torn outer CV boot',
      'Vibration under acceleration from worn inner tripod joint',
    ],
    safetyWarnings: [
      'Never hang the hub carrier by the flexible brake hose when separating the lower ball joint.',
      'Always use a brand-new 280 Nm hub lock nut — never reuse a staked/nyloc hub nut.',
    ],
    repairSteps: [
      {
        id: 'ds-1',
        title: 'Crack 30 mm Hub Nut on Ground',
        detail: 'Remove center wheel cap and crack the 280 Nm hub nut loose half a turn while the tyre is still gripping the floor.',
      },
      {
        id: 'ds-2',
        title: 'Separate Lower Ball Joint & Withdraw Shaft',
        detail:
          'Raise car, remove wheel, drain gearbox if working on left side, unbolt lower ball joint pinch bolt, swing strut outward, and slide CV splines out of hub.',
      },
    ],
    internNotes:
      'Listen on road test: rhythmic "click-click-click" during tight parking lot turns = outer CV joint!',
    quiz: {
      question: 'What classic symptom indicates a worn outer CV joint?',
      options: [
        'Rhythmic clicking noise while accelerating through a tight full-lock turn',
        'A high-pitched squeal only at idle in neutral',
        'Soft brake pedal sinking to the floor',
        'Engine overheating at traffic lights',
      ],
      correctIndex: 0,
      explanation:
        'A worn outer CV joint clicks rhythmically when articulated sharply during tight left or right turns under power.',
    },
  },
  {
    id: 'engine-mounts',
    code: 'CN0-MNT-10',
    name: 'Engine Mounts & Lower Dogbone Torque Rod',
    shortName: 'Engine Mounts',
    system: 'drivetrain',
    summary:
      'Three-point pendular mounting system: upper right hydraulic mount, upper left gearbox mount under battery, and lower rear "dogbone" torque restrictor.',
    difficulty: 'Beginner',
    estimatedTime: '30 min (dogbone) / 45 min (upper)',
    serviceInterval: 'Inspect rubber bushings every 60,000 km',
    anchor: [0.02, 0.34, 0.88],
    explodeOffset: [0.0, -0.52, -0.15],
    cameraOffset: [1.3, 0.35, 1.1],
    specs: {
      'Mount Layout': '3-point pendular (Right hydro + Left gearbox + Rear dogbone)',
      'Most Common Wear Item': 'Rear lower dogbone anti-torque link',
    },
    torqueSpecs: [
      { fastener: 'Lower dogbone torque rod bolts (M10)', value: '62 Nm' },
      { fastener: 'Upper right engine mount to chassis', value: '62 Nm' },
    ],
    tools: ['16 mm & 18 mm sockets', 'Pry bar (inspection)', 'Floor jack + wood block'],
    commonFaults: [
      'Gear lever visibly rocking back and forth when coming on/off throttle (torn dogbone bushing)',
      'Harsh cabin vibration at idle from collapsed upper right hydraulic mount',
      'Clunk when shifting from 1st to 2nd gear',
    ],
    safetyWarnings: [
      'Always support the engine/gearbox with a jack and wooden load-spreader before unbolting upper mounts.',
    ],
    repairSteps: [
      {
        id: 'em-1',
        title: 'Inspect Dogbone Bushing for Tears',
        detail: 'Raise car, pry gently on the lower rear torque rod between gearbox and subframe; torn rubber or excessive play means replacement.',
      },
      {
        id: 'em-2',
        title: 'Unbolt & Torque New Dogbone Mount',
        detail: 'Remove both 16 mm/18 mm through-bolts, swap in new dogbone link, and torque both bolts to 62 Nm.',
      },
    ],
    internNotes:
      'Replacing the lower dogbone mount takes 20 minutes and makes an old Twingo shift like brand new!',
    quiz: {
      question: 'Which symptom strongly points to a worn lower rear "dogbone" torque mount?',
      options: [
        'Noticeable clunk and gearstick rocking back and forth on/off throttle',
        'Dim headlights when turning on wipers',
        'Pulling to the left under light braking',
        'White smoke from the tailpipe',
      ],
      correctIndex: 0,
      explanation:
        'The dogbone link resists fore-aft engine pitching under torque; when its rubber tears, the engine and gear linkage rock dramatically.',
    },
  },

  // ======================== COOLING & FUEL ========================
  {
    id: 'radiator-fan',
    code: 'CN0-RAD-11',
    name: 'Front Coolant Radiator & Electric Cooling Fan',
    shortName: 'Radiator & Fan',
    system: 'cooling',
    summary:
      'Aluminum cross-flow radiator with plastic end tanks and single shrouded 12V electric cooling fan mounted directly behind the front bumper grille.',
    difficulty: 'Intermediate',
    estimatedTime: '1.5 – 2.0 hrs',
    serviceInterval: 'Flush & replace Type D coolant every 4–5 years',
    anchor: [0.0, 0.52, 1.54],
    explodeOffset: [0.0, 0.08, 0.65],
    cameraOffset: [1.35, 0.55, 1.55],
    specs: {
      'Coolant Type': 'Renault Glaceol RX Type D (Fluorescent Yellow-Green)',
      'Total Capacity': '5.5 – 6.0 Liters',
      'Fan Cut-In Temp': '~98°C (low speed) / ~102°C (high speed)',
    },
    torqueSpecs: [
      { fastener: 'Radiator upper support bracket bolts', value: '10 Nm' },
      { fastener: 'Fan shroud mounting bolts', value: '8 Nm' },
    ],
    tools: ['Hose clamp pliers', 'Coolant catch tray (8 L)', 'Cooling system pressure tester', 'Funnel'],
    commonFaults: [
      'Stone damage corroding lower aluminum radiator fins',
      'Failed low-speed radiator fan resistor mounted on fan shroud',
      'Weeping quick-release radiator hose O-rings',
    ],
    safetyWarnings: [
      'NEVER open the coolant expansion cap on a hot pressurized engine — scalding steam can cause severe burns!',
      'Keep hands clear of the electric cooling fan even with ignition off if engine is hot.',
    ],
    repairSteps: [
      {
        id: 'rd-1',
        title: 'Drain Coolant Safely (Cold Engine)',
        detail: 'Confirm coolant is cold, loosen expansion tank cap, place catch pan under bottom radiator hose, and release spring clamp to drain ~5.5 L.',
      },
      {
        id: 'rd-2',
        title: 'Refill & Bleed Air From Thermostat Housing',
        detail:
          'Fill slowly with Renault Type D coolant, crack the bleed screw on the thermostat housing until steady coolant flows without bubbles, then warm up until fan cycles twice.',
      },
    ],
    internNotes:
      'NEVER mix standard pink OAT coolant with Renault yellow-green Type D — mixing different coolant chemistries can gel and clog the heater matrix!',
    quiz: {
      question: 'Which coolant specification and approximate system capacity does the 2012 Twingo II 1.2 16V use?',
      options: [
        'Renault Glaceol RX Type D (yellow-green), ~5.5–6.0 Liters',
        'Plain tap water only, 2.0 Liters',
        'DOT 4 synthetic fluid, 1.0 Liter',
        '75W-80 mineral oil, 4.0 Liters',
      ],
      correctIndex: 0,
      explanation:
        'Renault specifies Glaceol RX Type D coolant (~5.5–6.0 L total system capacity) to protect aluminum head and radiator passages.',
    },
  },
  {
    id: 'coolant-expansion',
    code: 'D4F-THM-12',
    name: 'Type D Coolant Expansion Tank & Thermostat',
    shortName: 'Coolant Tank',
    system: 'cooling',
    summary:
      'Pressurized translucent coolant header tank (1.2–1.4 bar cap) paired with the gearbox-side thermostat housing and engine coolant temperature (ECT) sensor.',
    difficulty: 'Beginner',
    estimatedTime: '45 min (thermostat)',
    serviceInterval: 'Check level cold weekly; pressure-test annually',
    anchor: [0.46, 0.82, 0.96],
    explodeOffset: [0.75, 0.72, 0.15],
    cameraOffset: [1.15, 0.65, 1.15],
    specs: {
      'Cap Pressure Rating': '1.4 bar (brown/black cap depending on trim)',
      'Thermostat Opening Temp': '89°C',
      'Bleed Screw': 'Small plastic/brass screw on thermostat housing',
    },
    torqueSpecs: [
      { fastener: 'Thermostat housing bolts (M6)', value: '10 Nm' },
      { fastener: 'Coolant bleed screw', value: 'Hand snug (do not snap plastic)' },
    ],
    tools: ['8 mm & 10 mm sockets', 'Coolant refractometer/antifreeze tester', 'Pressure tester'],
    commonFaults: [
      'Thermostat stuck open — engine never reaches operating temp and cabin heater stays lukewarm',
      'Hairline crack in plastic thermostat housing weeping yellow-green crust onto top of gearbox',
      'Staining inside expansion tank making level hard to read',
    ],
    safetyWarnings: [
      'Always verify coolant level between MIN and MAX marks when engine is stone cold on level ground.',
    ],
    repairSteps: [
      {
        id: 'ce-1',
        title: 'Pressure Test at 1.2 Bar',
        detail: 'Attach hand-pump tester to expansion tank neck, pump to 1.2 bar, and check for pressure drop or leaks around the thermostat housing.',
      },
      {
        id: 'ce-2',
        title: 'Verify Thermostat Opening & Fan Cycle',
        detail:
          'After replacing thermostat or coolant, idle engine until upper radiator hose turns hot (~89°C) and electric fan kicks on, then recheck cold level next morning.',
      },
    ],
    internNotes:
      'Look for crusty yellow-green dried crystals on top of the JH1 gearbox — classic telltale sign of a weeping thermostat housing gasket!',
    quiz: {
      question: 'If the engine stays cold on the highway and the cabin heater only blows lukewarm air, what is the likely fault?',
      options: [
        'Thermostat stuck open',
        'Worn front brake pads',
        'Low gearbox oil',
        'Faulty alternator pulley',
      ],
      correctIndex: 0,
      explanation:
        'A thermostat stuck open lets coolant circulate constantly through the radiator, preventing the engine from reaching its ~89°C operating temperature.',
    },
  },
  {
    id: 'fuel-tank-pump',
    code: 'CN0-FUL-13',
    name: '40 L Fuel Tank & In-Tank Fuel Pump Module',
    shortName: 'Fuel Tank',
    system: 'cooling',
    summary:
      'Molded 40-liter HDPE petrol tank positioned safely under the rear seats, containing the submerged 12V fuel pump, level sender, and integrated filter.',
    difficulty: 'Intermediate',
    estimatedTime: '45 min (pump via rear seat hatch)',
    serviceInterval: 'Lifetime in-tank filter; test fuel pressure on misfire/no-start',
    anchor: [0.0, 0.34, -0.78],
    explodeOffset: [0.0, -0.58, -0.35],
    cameraOffset: [1.6, 0.55, -1.5],
    specs: {
      'Tank Capacity': '40 Liters (Unleaded 95 / E10 compatible)',
      'Rail Fuel Pressure': '~3.5 bar (regulated in-tank, returnless system)',
      'Service Access': 'Round black plastic cover beneath rear seat cushion',
    },
    torqueSpecs: [
      { fastener: 'Fuel tank mounting strap bolts', value: '21 Nm' },
      { fastener: 'Pump locking ring', value: 'Align index marks using ring wrench' },
    ],
    tools: ['Fuel pump locking ring wrench', 'Fuel pressure gauge', 'Class B fire extinguisher nearby'],
    commonFaults: [
      'No-start with zero pump prime hum when ignition key is turned to ON',
      'Erratic fuel gauge reading from worn sender potentiometer tracks',
      'Fuel smell inside cabin if locking ring rubber O-ring is pinched on reassembly',
    ],
    safetyWarnings: [
      'EXTREME FIRE HAZARD: Disconnect 12V battery, ensure ZERO sparks/open flames, ventilate bay, and keep a fire extinguisher within arm’s reach!',
      'Relieve fuel rail pressure before disconnecting any quick-connect fuel line.',
    ],
    repairSteps: [
      {
        id: 'ft-1',
        title: 'Listen for 2-Second Prime Hum',
        detail: 'Before removing anything, turn key to ignition ON while listening beneath the rear seat for the 2-second pump prime.',
      },
      {
        id: 'ft-2',
        title: 'Access Pump Through Rear Seat Floor Hatch',
        detail:
          'Slide/fold rear seats, pry off the round black access lid, unplug the 4-pin connector, depressurize and unclip the supply line, then spin off the locking ring.',
      },
    ],
    internNotes:
      'Great time-saver on the Twingo II: you do NOT have to drop the fuel tank to replace the fuel pump — there is an inspection hatch under the rear seats!',
    quiz: {
      question: 'How do you access the fuel pump module on a 2012 Twingo II?',
      options: [
        'Through the round service access lid underneath the rear seats',
        'By removing the engine and gearbox',
        'Through the front right wheel arch',
        'By removing the rear bumper',
      ],
      correctIndex: 0,
      explanation:
        'Renault provides a convenient floor access panel under the rear seats so the fuel pump can be serviced without dropping the 40 L tank.',
    },
  },

  // ======================== BRAKES & WHEELS ========================
  {
    id: 'front-brakes',
    code: 'CN0-BRK-14',
    name: 'Front 259 mm Ventilated Discs & Floating Calipers',
    shortName: 'Front Brakes',
    system: 'brakes',
    summary:
      'Internally ventilated 259 mm cast-iron front brake rotors paired with single-piston floating calipers (TRW/Lucas or Bosch) and acoustic wear pads.',
    difficulty: 'Beginner',
    estimatedTime: '45 – 60 min (pads & discs both sides)',
    serviceInterval: 'Inspect pads every 15,000 km; replace discs at 17.7 mm min',
    anchor: [0.71, 0.34, 1.14],
    explodeOffset: [0.68, 0.0, 0.18],
    cameraOffset: [1.25, 0.45, 1.15],
    specs: {
      'Disc Diameter': '259 mm (ventilated)',
      'New Disc Thickness': '20.6 mm',
      'Minimum Disc Thickness': '17.7 mm (discard limit)',
      'Brake Fluid': 'DOT 4 (Low Viscosity / ISO Class 6 recommended for ABS)',
    },
    torqueSpecs: [
      { fastener: 'Caliper carrier bracket bolts (M12)', value: '105 Nm' },
      { fastener: 'Caliper guide pin bolts (M8)', value: '32 Nm', note: 'Use new pre-coated threadlock bolts' },
      { fastener: 'Disc retaining Torx screws (T40)', value: '14 Nm' },
      { fastener: 'Wheel bolts (4× M12)', value: '105 – 110 Nm' },
    ],
    tools: ['13 mm & 18 mm sockets', 'T40 Torx bit', 'Piston rewind/compression clamp', 'Wire brush & silicone caliper grease', 'Micrometer'],
    commonFaults: [
      'Seized caliper slider pins causing uneven inner/outer pad wear and pulling',
      'Warped discs / hub face rust causing steering wheel vibration under braking',
      'Squealing pads from missing anti-rattle shims or dry abutment clips',
    ],
    safetyWarnings: [
      'ALWAYS pump the brake pedal firmly 5–6 times until rock-hard BEFORE driving off the lift after pushing caliper pistons back!',
      'Clean the wheel hub face to bare metal before fitting new discs to prevent runout.',
    ],
    repairSteps: [
      {
        id: 'brk-1',
        title: 'Measure Disc Thickness & Inspect Hose',
        detail: 'Remove front wheel, check flexible brake hose for cracks, and measure rotor thickness with a micrometer (replace if ≤ 17.7 mm or heavily lipped).',
      },
      {
        id: 'brk-2',
        title: 'Remove Caliper & Clean Slider Pins',
        detail:
          'Unbolt the 13 mm guide pins, support caliper with an S-hook (never hang by hose!), remove old pads, clean carrier abutments, and lubricate slider pins with silicone brake grease.',
      },
      {
        id: 'brk-3',
        title: 'Push Piston Back & Install New Disc/Pads',
        detail:
          'Watch brake fluid reservoir level while smoothly compressing the piston, clean hub face, fit new 259 mm disc (14 Nm T40 screws), torque carrier to 105 Nm, fit pads, and torque guide pins to 32 Nm.',
      },
      {
        id: 'brk-4',
        title: 'Pump Pedal Firm Before Moving Vehicle',
        detail: 'Torque wheels to 105–110 Nm in a star pattern, then pump the brake pedal until firm and verify fluid level.',
      },
    ],
    internNotes:
      'Every intern’s #1 safety habit: NEVER shift into Drive/1st after a brake job until you have pumped the pedal solid!',
    quiz: {
      question: 'What is the front brake disc diameter and wheel bolt torque for the 2012 Twingo II 1.2 16V?',
      options: [
        '259 mm ventilated discs; wheel bolts 105–110 Nm',
        '330 mm drilled discs; wheel bolts 180 Nm',
        '200 mm solid discs; wheel bolts 60 Nm',
        '280 mm rear discs; wheel bolts 85 Nm',
      ],
      correctIndex: 0,
      explanation:
        'The 1.2 16V Twingo II uses 259 mm ventilated front discs (20.6 mm new) and 4×100 wheel bolts torqued to 105–110 Nm.',
    },
  },
  {
    id: 'rear-drums',
    code: 'CN0-DRM-15',
    name: 'Rear 203 mm Brake Drums & Wheel Cylinders',
    shortName: 'Rear Drums',
    system: 'brakes',
    summary:
      '203 mm cast-iron rear brake drums with integrated wheel bearings/ABS tone rings, leading-trailing brake shoes, self-adjuster, and hydraulic wheel cylinders.',
    difficulty: 'Intermediate',
    estimatedTime: '1.0 – 1.5 hrs (both sides)',
    serviceInterval: 'Inspect & dust out every 45,000–60,000 km',
    anchor: [0.69, 0.34, -1.22],
    explodeOffset: [0.68, 0.0, -0.22],
    cameraOffset: [1.25, 0.45, -1.25],
    specs: {
      'Drum Inner Diameter': '203 mm (max wear limit 204.2 mm)',
      'Wheel Bearing': 'Pressed into rear drum hub (integrated)',
      'Parking Brake': 'Mechanical twin-cable acting on rear shoes',
    },
    torqueSpecs: [
      { fastener: 'Rear hub nut (NEW nut!)', value: '175 Nm' },
      { fastener: 'Wheel cylinder mounting bolts', value: '10 Nm' },
      { fastener: 'Wheel bolts (4× M12)', value: '105 – 110 Nm' },
    ],
    tools: ['30 mm socket', 'Brake spring pliers', 'Brake cleaner (aqueous/enclosed wash)', 'Torque wrench (200 Nm)'],
    commonFaults: [
      'Leaking wheel cylinder soaking brake shoes in fluid (always replace shoes + cylinders as a pair!)',
      'Seized handbrake cable or stuck automatic shoe adjuster causing high handbrake travel (>6 clicks)',
      'Humming noise at speed from worn rear wheel bearing pressed into drum',
    ],
    safetyWarnings: [
      'NEVER blow brake dust out with compressed air! Wash thoroughly with brake cleaner into a drip pan.',
      'Release the handbrake completely before trying to pull the rear drum off.',
    ],
    repairSteps: [
      {
        id: 'drm-1',
        title: 'Release Handbrake & Remove Hub Nut',
        detail: 'Chock front wheels, release handbrake fully, pry off grease cap, undo 30 mm rear hub nut, and pull the 203 mm drum straight off.',
      },
      {
        id: 'drm-2',
        title: 'Peel Back Wheel Cylinder Dust Boots',
        detail:
          'Gently lift the rubber boots on both ends of the wheel cylinder — ANY dampness means the cylinder is leaking and must be replaced.',
      },
      {
        id: 'drm-3',
        title: 'Work One Side at a Time',
        detail:
          'Leave the opposite side assembled as a reference photo/template for return springs, fit new hub nut, and torque to 175 Nm.',
      },
    ],
    internNotes:
      'Pro intern trick: Take a clear phone photo of the drum springs BEFORE removing a single spring, and always work on one side at a time!',
    quiz: {
      question: 'When inspecting rear 203 mm drum brakes, why should you gently peel back the wheel cylinder rubber dust boots?',
      options: [
        'To check for hidden brake fluid leaks before they ruin the shoes',
        'To add wheel bearing grease inside the cylinder',
        'To adjust the ABS sensor air gap',
        'To tighten the parking brake cable',
      ],
      correctIndex: 0,
      explanation:
        'A failing wheel cylinder traps leaking brake fluid behind its rubber boots first; any wetness means replacement is due.',
    },
  },
  {
    id: 'brake-booster-abs',
    code: 'CN0-ABS-16',
    name: 'Brake Servo, Master Cylinder & ABS Block',
    shortName: 'ABS & Master Cyl',
    system: 'brakes',
    summary:
      'Engine-vacuum brake booster, tandem master cylinder with DOT 4 reservoir, and 4-channel Bosch ABS hydraulic modulator.',
    difficulty: 'Intermediate',
    estimatedTime: '45 min (full brake fluid flush)',
    serviceInterval: 'Replace DOT 4 brake fluid every 2 years (hygroscopic!)',
    anchor: [-0.42, 0.78, 0.78],
    explodeOffset: [-0.68, 0.65, -0.05],
    cameraOffset: [-1.15, 0.65, 1.15],
    specs: {
      'Brake Fluid Spec': 'DOT 4 (ISO 4925 Class 6 / LV)',
      'Flush Capacity': '~1.0 Liter for complete 4-corner bleed',
      'Bleed Sequence': 'Furthest to closest (RR → RL → FR → FL)',
    },
    torqueSpecs: [
      { fastener: 'Brake caliper bleed nipples', value: '8 – 10 Nm' },
      { fastener: 'Master cylinder mounting nuts', value: '21 Nm' },
    ],
    tools: ['Pressure brake bleeder (1.5–2.0 bar max)', '8 mm / 11 mm flare-nut spanners', 'Brake fluid moisture tester'],
    commonFaults: [
      'Moisture-contaminated brake fluid (>3% water) causing spongy pedal and corroded ABS valves',
      'Hard wooden brake pedal from split vacuum servo hose or faulty one-way check valve',
      'ABS warning light caused by cracked front wheel speed sensor tone ring or wiring',
    ],
    safetyWarnings: [
      'DOT 4 brake fluid instantly strips car paint — wipe any spill immediately with water.',
      'Never let the master cylinder reservoir run dry during bleeding, or air will enter the ABS hydraulic block (requiring OBD scanner bleed).',
    ],
    repairSteps: [
      {
        id: 'ab-1',
        title: 'Test Fluid Moisture & Vacuum Booster',
        detail:
          'Test fluid boiling/moisture % at reservoir. With engine off, pump pedal hard, hold foot on pedal, and start engine — pedal should sink smoothly ~2 cm if vacuum servo is healthy.',
      },
      {
        id: 'ab-2',
        title: 'Pressure-Bleed All Four Corners',
        detail: 'Attach pressure bleeder at ~1.5 bar with fresh DOT 4 and bleed each corner until crystal-clear bubble-free fluid emerges.',
      },
    ],
    internNotes:
      'Brake fluid absorbs moisture straight from the air — even on low-mileage cars, flush DOT 4 every 2 years to protect the expensive ABS block.',
    quiz: {
      question: 'Why must DOT 4 brake fluid be flushed every 2 years regardless of mileage?',
      options: [
        'It is hygroscopic (absorbs water), lowering boiling point and corroding ABS/caliper internals',
        'It turns into solid grease after 24 months',
        'It evaporates completely through the tyres',
        'It thickens the engine oil',
      ],
      correctIndex: 0,
      explanation:
        'Water absorbed by DOT 4 fluid causes vapor lock under hard braking and rusts internal master cylinder and ABS valves.',
    },
  },
  {
    id: 'wheels-tires',
    code: 'CN0-WHL-17',
    name: '15" 4×100 Alloy Wheels & 185/55 R15 Tyres',
    shortName: 'Wheels & Tyres',
    system: 'brakes',
    summary:
      'Four 4-stud (4×100 PCD, 60.1 mm center bore) 15-inch alloy wheels shod with 185/55 R15 tyres (14" 175/65 R14 on base trims).',
    difficulty: 'Beginner',
    estimatedTime: '20 min (rotation / torque)',
    serviceInterval: 'Check tyre pressures monthly; rotate every 10,000 km',
    anchor: [0.8, 0.31, 1.14],
    explodeOffset: [1.18, 0.0, 0.0],
    cameraOffset: [1.65, 0.45, 1.5],
    specs: {
      'Bolt Pattern (PCD)': '4 × 100 mm, Center Bore 60.1 mm',
      'Tyre Size': '185/55 R15 (or 175/65 R14 base)',
      'Cold Tyre Pressure': 'Front 2.2 bar (32 psi) / Rear 2.0 bar (29 psi)',
      'Legal Min Tread': '1.6 mm (shop recommends replacing at 3.0 mm)',
    },
    torqueSpecs: [
      { fastener: 'Wheel bolts (M12 × 1.5, dry threads)', value: '105 – 110 Nm', note: 'Star pattern, final torque on ground' },
    ],
    tools: ['17 mm / 19 mm protective wheel socket', 'Calibrated torque wrench', 'Tyre tread depth gauge', 'Calibrated inflator'],
    commonFaults: [
      'Inner shoulder wear on front tyres from worn track rod ends or misaligned toe',
      'Corroded alloy wheel rim bead causing slow overnight leaks',
      'Overtightened wheel bolts from impact guns stretching threads',
    ],
    safetyWarnings: [
      'NEVER tighten wheel bolts fully with an impact wrench! Start bolts by hand, snug lightly, lower onto ground, and finish with a calibrated torque wrench at 105–110 Nm.',
    ],
    repairSteps: [
      {
        id: 'wh-1',
        title: 'Inspect Tread Depth & DOT Date Code',
        detail: 'Measure inner, center, and outer tread grooves (uneven wear reveals suspension/alignment faults) and check 4-digit DOT manufacturing week/year.',
      },
      {
        id: 'wh-2',
        title: 'Torque in Star Sequence',
        detail: 'Clean hub mating face, start all 4 bolts by hand, lower car until tyres touch, and torque opposite bolts (1-3-2-4) to 105–110 Nm.',
      },
    ],
    internNotes:
      'Always double-click every wheel bolt around the whole car before handing keys back — wheel torque is a zero-compromise safety check.',
    quiz: {
      question: 'What is the proper tightening sequence and torque for the 2012 Twingo II wheel bolts?',
      options: [
        'Crisscross / star pattern, torqued to 105–110 Nm on the ground',
        'Circular pattern, tightened with an impact gun until it stops',
        'Star pattern, torqued to 45 Nm in the air',
        'Any order, torqued to 200 Nm with copper grease on threads',
      ],
      correctIndex: 0,
      explanation:
        'Start bolts by hand, tighten dry threads in a crisscross/star pattern, and torque to 105–110 Nm with a calibrated wrench.',
    },
  },

  // ======================== SUSPENSION & STEERING ========================
  {
    id: 'front-struts',
    code: 'CN0-SUS-18',
    name: 'Front MacPherson Struts, Springs & Wishbones',
    shortName: 'Front Struts',
    system: 'suspension',
    summary:
      'Independent front MacPherson strut suspension with coil springs, top strut bearings, lower forged/stamped wishbones, and anti-roll bar drop links.',
    difficulty: 'Intermediate',
    estimatedTime: '1.5 – 2.0 hrs (pair)',
    serviceInterval: 'Inspect springs, dampers & ball joints every service',
    anchor: [0.58, 0.56, 1.14],
    explodeOffset: [0.55, 0.12, 0.3],
    cameraOffset: [1.35, 0.5, 1.3],
    specs: {
      'Front Layout': 'MacPherson strut + lower A-arm wishbone + anti-roll bar',
      'Top Mount': 'Rubber insulator + rotational strut bearing',
      'Alignment After': 'Front toe check required if lower arm/strut disturbed',
    },
    torqueSpecs: [
      { fastener: 'Strut-to-hub knuckle bolts (2× M12)', value: '105 Nm' },
      { fastener: 'Top strut mount center nut', value: '62 Nm' },
      { fastener: 'Lower ball joint pinch bolt', value: '55 Nm' },
      { fastener: 'Wishbone subframe bolts (tighten at ride height)', value: '90 Nm' },
    ],
    tools: ['Certified coil spring compressor (cage/twin-hook)', '16/18/21 mm sockets', '6 mm Allen key', 'Pry bar'],
    commonFaults: [
      'Snapped bottom coil on front springs — VERY common on Twingo II! Listen for "boing" when turning steering wheel',
      'Knocking over speed bumps from worn lower ball joints or anti-roll bar drop links',
      'Misting/leaking shock absorber oil seals',
    ],
    safetyWarnings: [
      'HIGH STORED ENERGY: Never undo the center strut piston nut without a properly rated coil spring compressor securely gripping the spring!',
      'Always tighten rubber wishbone bushings at normal ride height (suspension loaded) so the rubber does not twist and tear.',
    ],
    repairSteps: [
      {
        id: 'fs-1',
        title: 'Inspect Lower Coil Spring Tails',
        detail: 'Run a gloved hand (carefully) and flashlight along the bottom perch of both front springs to check for snapped spring tips.',
      },
      {
        id: 'fs-2',
        title: 'Check Ball Joint & Strut Bearing Play',
        detail:
          'Shake wheel at 12 & 6 o’clock for bearing/ball joint play, and have a helper turn steering lock-to-lock while holding the spring to feel for dry/binding top strut bearings.',
      },
    ],
    internNotes:
      'Twingo II shop classic: always replace front coil springs in PAIRS — if one snapped from rust/fatigue, the other side is right behind it!',
    quiz: {
      question: 'Why must wishbone rubber pivot bolts be torqued with the suspension at normal ride height?',
      options: [
        'To prevent pre-twisting and rapidly tearing the bonded rubber bushings when lowered',
        'Because the bolts do not fit when the wheels are hanging',
        'To bleed the shock absorbers',
        'To align the brake calipers',
      ],
      correctIndex: 0,
      explanation:
        'Tightening rubber bushings while the arm droops fully twists the rubber severely once the car’s weight rests on the wheels, destroying the bushing quickly.',
    },
  },
  {
    id: 'steering-rack',
    code: 'CN0-STR-19',
    name: 'Electric Power Steering (EPS) & Track Rods',
    shortName: 'Steering Rack',
    system: 'suspension',
    summary:
      'Column-mounted electric power steering (no messy hydraulic PAS fluid!) driving a mechanical rack-and-pinion with inner axial joints and outer track rod ends.',
    difficulty: 'Intermediate',
    estimatedTime: '45 min (track rod ends + alignment)',
    serviceInterval: 'Inspect rack gaiters & tie-rod play annually',
    anchor: [0.0, 0.36, 0.92],
    explodeOffset: [0.0, -0.45, 0.15],
    cameraOffset: [1.45, 0.45, 1.3],
    specs: {
      'Assist Type': 'Electric Power Steering (EPS) — zero hydraulic fluid',
      'Turns Lock-to-Lock': '~3.1 turns (tight city turning circle)',
      'Front Toe Spec': '0°00′ ± 0°10′ (check exact laser aligner spec)',
    },
    torqueSpecs: [
      { fastener: 'Track rod end locknut (M14)', value: '44 Nm' },
      { fastener: 'Track rod end ball joint nut (M10)', value: '37 Nm' },
      { fastener: 'Steering rack to subframe bolts', value: '62 Nm' },
    ],
    tools: ['16 mm & 19 mm spanners', 'Ball joint puller', 'Inner tie-rod tool', '4-wheel alignment rig'],
    commonFaults: [
      'Play felt at 3 & 9 o’clock wheel shake test caused by worn outer track rod end or inner axial ball joint',
      'Split steering rack rubber gaiters allowing water to rust the rack teeth',
      'Steering wheel off-center after hitting a pothole',
    ],
    safetyWarnings: [
      'A 4-wheel alignment (toe adjustment) is MANDATORY after replacing any track rod end or inner tie rod.',
    ],
    repairSteps: [
      {
        id: 'st-1',
        title: 'Perform 3 & 9 O’Clock Play Check',
        detail:
          'With front wheels off the ground, rock each wheel horizontally while watching the outer track rod end and feeling the inner rack gaiter for knocking play.',
      },
      {
        id: 'st-2',
        title: 'Count Threads & Perform Laser Alignment',
        detail:
          'When replacing a track rod end, count exact revolutions during removal so toe is close enough to drive straight onto the alignment rack.',
      },
    ],
    internNotes:
      'Because the 2012 Twingo uses Electric Power Steering (EPS), don’t spend 10 minutes looking for a power steering fluid reservoir under the bonnet!',
    quiz: {
      question: 'Which wheel-shake test specifically checks for play in steering track rod ends and inner axial joints?',
      options: [
        'Rocking the raised front wheel firmly at the 3 and 9 o’clock positions',
        'Spinning the rear wheels backward',
        'Pressing the roof panel downward',
        'Pulling the handbrake lever up and down',
      ],
      correctIndex: 0,
      explanation:
        'Horizontal rocking at 3 & 9 o’clock loads the steering tie rods directly, revealing any looseness in the outer or inner ball joints.',
    },
  },
  {
    id: 'rear-torsion-beam',
    code: 'CN0-RAX-20',
    name: 'Rear H-Type Torsion Beam Axle & Dampers',
    shortName: 'Rear Axle',
    system: 'suspension',
    summary:
      'Simple, durable twist-beam rear axle with separate rear coil springs and angled monotube/twin-tube dampers mounted outside the boot floor.',
    difficulty: 'Beginner',
    estimatedTime: '45 min (rear shock absorbers pair)',
    serviceInterval: 'Inspect shock leaks & trailing arm bushes annually',
    anchor: [0.0, 0.34, -1.22],
    explodeOffset: [0.0, -0.52, -0.55],
    cameraOffset: [-1.5, 0.55, -1.65],
    specs: {
      'Rear Layout': 'Semi-independent H-section torsion beam',
      'Spring / Damper': 'Divorced coil springs & vertical/angled rear shocks',
      'Rear Alignment': 'Fixed non-adjustable beam geometry',
    },
    torqueSpecs: [
      { fastener: 'Rear shock absorber lower bolt (at ride height)', value: '105 Nm' },
      { fastener: 'Rear shock upper mounting nut', value: '21 Nm' },
      { fastener: 'Rear axle pivot bolts', value: '105 Nm' },
    ],
    tools: ['16 mm & 18 mm sockets', 'Transmission jack (to support beam)', 'Torque wrench'],
    commonFaults: [
      'Wet oil film streaking down rear shock bodies causing bouncy rear end',
      'Broken rear coil spring sitting crooked in rubber pad',
      'Perished rubber trailing-arm bushes clunking over bumps',
    ],
    safetyWarnings: [
      'Support the rear axle beam with a transmission jack before unbolting BOTH lower shock bolts so the beam does not drop and stretch the rear brake hoses!',
    ],
    repairSteps: [
      {
        id: 'ra-1',
        title: 'Support Beam & Unbolt Lower Shock',
        detail: 'Raise rear, place jack gently under torsion beam, remove the 18 mm lower shock bolt and upper mount nut inside the rear wheel well/boot.',
      },
      {
        id: 'ra-2',
        title: 'Prime New Shocks & Torque at Ride Height',
        detail:
          'Cycle new shock absorbers vertically 3–4 times by hand before installation, fit loosely, raise beam to normal ride height, then torque lower bolt to 105 Nm.',
      },
    ],
    internNotes:
      'Rear shock replacement on a Twingo II is one of the cleanest, most satisfying beginner suspension jobs in the shop!',
    quiz: {
      question: 'Why must you support the rear torsion beam before unbolting both rear shock absorbers?',
      options: [
        'So the beam does not drop too far and overstretch the flexible rear brake hoses (or pop springs out)',
        'Because the fuel tank is bolted to the shocks',
        'To keep the engine from tilting',
        'Because the steering wheel will lock',
      ],
      correctIndex: 0,
      explanation:
        'The rear shocks limit maximum axle droop; disconnecting both without support lets the beam fall and can tear the rear brake flexi hoses.',
    },
  },

  // ======================== ELECTRICAL & EXHAUST ========================
  {
    id: 'battery-12v',
    code: 'CN0-BAT-21',
    name: '12V Low-Profile Battery (L1) & Engine Fuse Box',
    shortName: '12V Battery',
    system: 'electrical',
    summary:
      'Low-profile 175 mm tall L1/LB1 12V lead-acid starter battery positioned on the left side of the engine bay next to the UPC protection/fuse module.',
    difficulty: 'Beginner',
    estimatedTime: '15 – 20 min',
    serviceInterval: 'Load-test battery every autumn / before winter',
    anchor: [-0.46, 0.74, 1.18],
    explodeOffset: [-0.88, 0.65, 0.35],
    cameraOffset: [-1.15, 0.65, 1.25],
    specs: {
      'Size Group': 'L1 / LB1 LOW PROFILE (207 × 175 × 175 mm height!)',
      'Capacity / CCA': '47–53 Ah / 420–500 CCA (12V)',
      'Resting Voltage': '12.6V (100% charged) | <12.2V = needs charging/test',
      'Charging Voltage': '13.8V – 14.4V with engine running',
    },
    torqueSpecs: [
      { fastener: 'Battery clamp hold-down bolt (13 mm)', value: '12 Nm' },
      { fastener: 'Terminal clamp nuts (10 mm)', value: '6 Nm (snug, do not crack lead post)' },
    ],
    tools: ['10 mm & 13 mm sockets', 'Digital multimeter / CCA battery tester', 'Terminal cleaning brush'],
    commonFaults: [
      'Tall 190 mm battery fitted by mistake rubbing against underside of bonnet!',
      'Corroded chassis earth strap causing slow cranking or random dashboard warnings',
      'Radio security code needed after battery disconnection (verify code before disconnecting!)',
    ],
    safetyWarnings: [
      'DISCONNECT NEGATIVE (−) FIRST, RECONNECT NEGATIVE (−) LAST! This prevents shorting your spanner to the car body while on the positive (+) terminal.',
      'Wear eye protection — lead-acid batteries contain sulfuric acid and emit explosive hydrogen gas.',
    ],
    repairSteps: [
      {
        id: 'bt-1',
        title: 'Test Resting & Charging Voltage',
        detail:
          'Measure voltage across posts: ~12.6V engine off, ≥10.2V while cranking, and 13.8–14.4V with engine running and headlights on.',
      },
      {
        id: 'bt-2',
        title: 'Safe Replacement Sequence (NEG First)',
        detail:
          'Wait 3 min after key-off for ECUs to sleep, remove NEG (−) black clamp first, then POS (+) red clamp, undo the 13 mm hold-down clamp, and verify the replacement is 175 mm LOW PROFILE.',
      },
    ],
    internNotes:
      'Remember the electrician’s mantra: "Negative OFF first, Negative ON last" — and ALWAYS verify 175 mm low-profile height on Twingo II!',
    quiz: {
      question: 'What is the mandatory battery disconnection order and height specification for the 2012 Twingo II?',
      options: [
        'Disconnect Negative (−) first; use a 175 mm low-profile L1 battery',
        'Disconnect Positive (+) first; use a tall 190 mm L3 battery',
        'Disconnect both at once with one metal wrench; any height fits',
        'Leave engine running while swapping battery; 24V battery',
      ],
      correctIndex: 0,
      explanation:
        'Removing the negative ground first prevents accidental short-circuiting of the positive terminal to chassis ground, and 175 mm height ensures bonnet clearance.',
    },
  },
  {
    id: 'alternator-starter',
    code: 'D4F-ALT-22',
    name: 'Alternator, Auxiliary Belt & Starter Motor',
    shortName: 'Alternator/Belt',
    system: 'electrical',
    summary:
      'Belt-driven 12V alternator (approx. 75–90A) mounted on the front-right of the D4F block driven by a multi-rib serpentine belt, plus gear-reduction starter on the rear/flywheel side.',
    difficulty: 'Intermediate',
    estimatedTime: '45 min (aux belt) / 1.5 hrs (alternator)',
    serviceInterval: 'Inspect auxiliary belt ribs every service; replace with timing belt',
    anchor: [0.36, 0.62, 1.35],
    explodeOffset: [0.68, 0.25, 0.62],
    cameraOffset: [1.25, 0.55, 1.4],
    specs: {
      'Alternator Output': '12V / 75–90A (13.8–14.4V regulated)',
      'Drive Belt': 'Poly-V serpentine belt (length varies w/ or w/o A/C)',
      'Starter Motor': '12V ~0.85 kW mounted on rear of engine/bellhousing',
    },
    torqueSpecs: [
      { fastener: 'Alternator pivot & bracket bolts', value: '44 Nm' },
      { fastener: 'Alternator B+ output nut (M8)', value: '12 Nm', note: 'Disconnect battery first!' },
    ],
    tools: ['13/16 mm sockets & spanners', 'Multimeter / clamp ammeter', 'Serpentine belt routing diagram'],
    commonFaults: [
      'Squealing on cold damp mornings from glazed or loose auxiliary belt',
      'Red battery warning light on dash caused by worn alternator brushes/regulator',
      'Shredded auxiliary belt wrapping behind crank pulley and jumping the timing belt!',
    ],
    safetyWarnings: [
      'ALWAYS disconnect the battery negative terminal before working on the alternator B+ stud or starter main cable — both are permanently live 12V!',
      'NEVER ignore a frayed auxiliary belt on a Renault — belt shreds can get pulled into the timing belt cover and destroy the engine.',
    ],
    repairSteps: [
      {
        id: 'al-1',
        title: 'Inspect Poly-V Belt Ribs for Cracking',
        detail: 'Shine a bright light onto the ribbed inner face of the belt; check for transverse cracks, glazing, or frayed edges.',
      },
      {
        id: 'al-2',
        title: 'Perform Voltage Drop & Ripple Test',
        detail:
          'Check charging voltage at 2,000 rpm with headlights and rear demister ON (should stay ≥ 13.6V); excessive AC ripple (>0.1V AC) points to failing rectifier diodes.',
      },
    ],
    internNotes:
      'Snap a quick photo of the serpentine belt routing around the pulleys BEFORE taking the belt off!',
    quiz: {
      question: 'Why is a frayed auxiliary (serpentine) belt especially dangerous on a Renault D4F engine?',
      options: [
        'Shredded strands can get sucked behind the crank pulley and cause the timing belt to jump',
        'It stops the rear drum brakes from working',
        'It drains the fuel tank',
        'It locks the gearbox in 5th gear',
      ],
      correctIndex: 0,
      explanation:
        'On Renault engines, a snapping auxiliary belt frequently gets entangled around the crank pulley and forces the timing belt off its teeth.',
    },
  },
  {
    id: 'exhaust-catalyst',
    code: 'D4F-EXH-23',
    name: 'Exhaust Manifold, Catalytic Converter & Silencer',
    shortName: 'Exhaust & Cat',
    system: 'electrical',
    summary:
      'Close-coupled front exhaust manifold & 3-way catalytic converter (pre-cat + post-cat oxygen sensors) running down the central underbody tunnel to a transverse rear silencer.',
    difficulty: 'Intermediate',
    estimatedTime: '45 – 60 min (rear silencer / flexi)',
    serviceInterval: 'Inspect hangers, flexi pipe & leaks annually',
    anchor: [0.02, 0.24, -0.35],
    explodeOffset: [0.0, -0.78, -0.15],
    cameraOffset: [1.95, 0.4, -0.6],
    specs: {
      'Emissions Standard': 'Euro 5 (2012 Phase 2)',
      'Oxygen Sensors': '2× heated Lambda (Upstream bank 1 S1 + Downstream S2)',
      'Rear Hangers': 'Rubber isolator mounts (check for dry rot)',
    },
    torqueSpecs: [
      { fastener: 'Exhaust manifold nuts (copper locknuts)', value: '25 Nm' },
      { fastener: 'Oxygen (Lambda) sensor', value: '45 Nm', note: 'Use 22 mm slotted O2 socket' },
      { fastener: 'Exhaust sleeve clamp bolts', value: '35 Nm' },
    ],
    tools: ['22 mm slotted O2 sensor socket', 'Penetrating oil', '13/16 mm sockets', 'Exhaust hanger pliers'],
    commonFaults: [
      'Rotten rubber rear silencer hanger letting the back box sag and rattle',
      'Blowing flexi-joint or center pipe sleeve clamp causing loud booming exhaust note',
      'P0420 Catalyst Efficiency or P0130/P0136 O2 sensor heater fault',
    ],
    safetyWarnings: [
      'Catalytic converters reach >500°C! Allow the exhaust system to cool completely before touching.',
      'Never run an engine inside a closed bay without an exhaust extraction hose attached.',
    ],
    repairSteps: [
      {
        id: 'ex-1',
        title: 'Check for Soot Marks & Hanger Tears',
        detail: 'Trace the entire exhaust from manifold to tailpipe looking for black carbon streaks (exhaust leak signatures) and perished rubber hangers.',
      },
      {
        id: 'ex-2',
        title: 'Soak Fasteners & Replace Clamps/Gaskets',
        detail:
          'Soak rusty exhaust clamp nuts in penetrating oil 15 minutes ahead, use fresh exhaust assembly paste lightly on slip joints, and check for zero leaks at idle.',
      },
    ],
    internNotes:
      'Look for fuzzy black soot halos around exhaust joints — they point directly to tiny leaks you might not hear at idle.',
    quiz: {
      question: 'What visual clue under the car immediately reveals a small exhaust leak at a pipe joint?',
      options: [
        'Black carbon soot streaking outward around the joint or clamp',
        'Bright green liquid pooling on the floor',
        'Clear water dripping from the A/C drain',
        'Silver grease on the rear tyre',
      ],
      correctIndex: 0,
      explanation:
        'Escaping exhaust gases deposit fine black carbon soot around the edges of leaking gaskets, flexi pipes, or sleeve clamps.',
    },
  },

  // ======================== PIPING, HOSES, CABLES & SENSORS ========================
  {
    id: 'coolant-heater-hoses',
    code: 'D4F-CLH-27',
    name: 'Coolant Pipes, Heater Matrix Hoses & Bleed Screws',
    shortName: 'Coolant & Bleed Pipes',
    system: 'cooling',
    summary:
      'Complete D4F coolant plumbing: upper/lower radiator hoses, continuous-flow cabin heater matrix pipes passing through the bulkhead, and the TWO critical bleed screws used to purge air locks.',
    difficulty: 'Intermediate',
    estimatedTime: '30 – 45 min (bleed & flush)',
    serviceInterval: 'Inspect hose softness & spring clamps at every service',
    anchor: [0.06, 0.72, 1.02],
    explodeOffset: [0.18, 0.52, 0.35],
    cameraOffset: [1.15, 0.65, 1.2],
    specs: {
      'Bleed Screw #1': 'Directly on/beside the gearbox-side thermostat housing',
      'Bleed Screw #2': 'Inline plastic cap (looks like a bike tyre valve cap) on firewall heater hose',
      'Heater Matrix Flow': 'Continuous flow — no water shut-off valve on D4F',
      'Coolant Spec': 'Renault Glaceol RX Type D (5.5 – 6.0 L total)',
    },
    torqueSpecs: [
      { fastener: 'Thermostat housing bleed screw', value: 'Hand snug (do not overtighten plastic)' },
      { fastener: 'Heater hose inline bleed cap', value: 'Finger tight until seated' },
    ],
    tools: ['Spring hose clamp pliers', 'Header bleed funnel', 'Catch tray', 'Shop rags'],
    commonFaults: [
      'Airlock trapped in heater matrix after coolant change causing cold cabin air & erratic temp gauge',
      'Snapped plastic heater-hose bleed screw from overtightening with pliers',
      'Swollen or weeping lower radiator hose near oil filter drips',
    ],
    safetyWarnings: [
      'NEVER crack open either bleed screw or the expansion cap while the coolant is hot/pressurized!',
      'Always bleed BOTH screws (thermostat AND firewall heater hose) until a solid bubble-free stream appears.',
    ],
    repairSteps: [
      {
        id: 'chp-1',
        title: 'Fill Expansion Tank & Open Both Bleed Screws (Cold)',
        detail:
          'Fill the expansion bottle to MAX with Type D coolant, then crack open the thermostat housing bleed screw AND the firewall heater-hose bleed cap until steady liquid flows with zero air bubbles.',
      },
      {
        id: 'chp-2',
        title: 'Close Screws, Set Cabin Heater HOT & Warm Up',
        detail:
          'Close both bleed points snug by hand, set cabin temperature dial to full HOT, start engine, and hold ~2,000 rpm periodically until the electric radiator fan cycles twice.',
      },
      {
        id: 'chp-3',
        title: 'Recheck Cold Level Next Morning',
        detail:
          'Allow engine to cool completely, verify coolant sits between MIN and MAX, and inspect all spring clamps and firewall heater pipe junctions for drips.',
      },
    ],
    internNotes:
      'Classic D4F gotcha: interns bleed the thermostat screw and forget the second bicycle-valve bleed cap on the rear heater hose near the firewall!',
    quiz: {
      question: 'Where are the TWO coolant air-bleed points located on a 2012 Twingo II 1.2 16V D4F?',
      options: [
        'One on the thermostat housing and one inline on the firewall heater matrix hose',
        'One on the oil dipstick and one on the battery tray',
        'Both on the bottom of the front bumper',
        'The D4F has zero bleed screws',
      ],
      correctIndex: 0,
      explanation:
        'The D4F traps air easily unless you purge BOTH the thermostat housing bleed screw and the inline cap on the cabin heater hose at the bulkhead.',
    },
  },
  {
    id: 'fuel-rail-evap',
    code: 'D4F-INJ-28',
    name: 'Fuel Rail, 4 Injectors, Fuel Lines & EVAP Canister',
    shortName: 'Fuel Rail & Lines',
    system: 'cooling',
    summary:
      'Returnless 3.5-bar fuel supply line routed along the right underbody channel to the engine fuel rail & 4 injectors, paired with the EVAP charcoal canister and vapour purge line.',
    difficulty: 'Intermediate',
    estimatedTime: '1.0 hr (injectors — requires lifting upper plenum)',
    serviceInterval: 'Inspect underbody line clips & quick-connects annually',
    anchor: [0.22, 0.56, 0.35],
    explodeOffset: [0.45, -0.15, 0.15],
    cameraOffset: [1.55, 0.65, 1.35],
    specs: {
      'Fuel System Type': 'Returnless 3.5 bar (pressure regulated in tank, no return line)',
      Injectors: '4× multi-hole solenoid injectors beneath upper composite plenum',
      'Underbody Routing': 'Protected right-hand floor channel away from exhaust tunnel',
      'EVAP System': 'Charcoal canister near rear-right arch + purge valve on intake',
    },
    torqueSpecs: [
      { fastener: 'Fuel rail retaining bolts (M6)', value: '10 Nm' },
      { fastener: 'Intake plenum bolts (removed for injector access)', value: '10 Nm' },
    ],
    tools: ['Quick-connect fuel line release tool', 'Fuel pressure gauge', 'New injector O-ring kit', 'Class B fire extinguisher'],
    commonFaults: [
      'Check Engine Light (P0443/P0444) from stuck EVAP purge solenoid or unclipped vapour hose',
      'Misfire on one cylinder caused by clogged injector or brittle injector harness clip',
      'Missing underbody heat shield causing vapour lock or sagging fuel pipe near exhaust',
    ],
    safetyWarnings: [
      'Depressurize the 3.5-bar fuel rail before unclipping any green quick-connect fitting — wrap a shop rag around the coupling to catch spray.',
      'Lubricate new injector O-rings lightly with clean silicone grease or petrol before pressing into the rail so they do not nick and leak.',
    ],
    repairSteps: [
      {
        id: 'fr-1',
        title: 'Trace Underbody Fuel & EVAP Channels',
        detail:
          'Verify the supply pipe and EVAP vapour pipe are clipped securely in their factory plastic floor channels on the right side, well clear of the exhaust heat shield.',
      },
      {
        id: 'fr-2',
        title: 'Lift Intake Plenum to Access Rail & Injectors',
        detail:
          'Depressurize fuel system, unbolt the upper plastic intake plenum, unplug all 4 injector connectors, and inspect spray patterns / coil resistance (~12–16 Ω).',
      },
    ],
    internNotes:
      'Remember: the D4F is a RETURNLESS system — there is only ONE pressurised fuel feed pipe plus the EVAP vapour purge pipe running forward from the tank.',
    quiz: {
      question: 'Why does the 2012 Twingo II D4F fuel rail have only one fuel feed line and no return line?',
      options: [
        'It uses a returnless system with the 3.5-bar pressure regulator integrated inside the in-tank pump module',
        'Excess fuel drains into the oil sump',
        'It uses a mechanical carburettor float bowl',
        'The return line runs through the coolant radiator',
      ],
      correctIndex: 0,
      explanation:
        'Fuel pressure is regulated directly inside the 40 L tank module at ~3.5 bar, eliminating a hot underbody return line.',
    },
  },
  {
    id: 'brake-lines-handbrake',
    code: 'CN0-BKL-29',
    name: 'ABS Hard Brake Lines, Flexi Hoses & Handbrake Cables',
    shortName: 'Brake Lines & Cables',
    system: 'brakes',
    summary:
      'Four rigid copper-nickel/steel hydraulic brake lines routed from the Bosch ABS block to all four flexible wheel hoses, plus twin mechanical handbrake cables running under the floor tunnel to the rear drums.',
    difficulty: 'Intermediate',
    estimatedTime: '45 min per flexi hose / 1.0 hr cables',
    serviceInterval: 'Inspect rigid lines for rust & flexi hoses for cracking every MOT/service',
    anchor: [-0.36, 0.34, 0.05],
    explodeOffset: [-0.45, -0.45, 0.0],
    cameraOffset: [-1.85, 0.6, 0.9],
    specs: {
      'Hard Line Material': '4.75 mm (3/16") steel / Kunifer brake tubing with M10×1 flare nuts',
      'Flexi Hoses': '4× reinforced rubber hoses (2 front steering lock, 2 rear axle pivot)',
      'Handbrake Cables': 'Dual independent Bowden cables routed clear of exhaust heat shield',
      'Floor Routing': 'Left-side protected channel clips from ABS block to rear axle',
    },
    torqueSpecs: [
      { fastener: 'M10×1 brake pipe flare union nuts', value: '14 – 18 Nm', note: 'ALWAYS use a 6-sided flare-nut spanner!' },
      { fastener: 'Front flexi hose banjo / caliper union', value: '25 – 30 Nm' },
    ],
    tools: ['11 mm flare-nut (line) spanner', 'Brake hose clamp', 'Pressure brake bleeder', 'Inspection mirror'],
    commonFaults: [
      'Rounded brake pipe union nuts from using a standard open-end spanner instead of a flare-nut spanner',
      'Perished rubber outer cracks on front flexi hoses near steering lock bend or rear axle flexi hoses',
      'Seized or frayed rear handbrake cable causing one rear drum to drag and overheat',
    ],
    safetyWarnings: [
      'NEVER use an ordinary open-ended spanner on rusty brake line nuts — always use a proper 11 mm 6-point flare-nut spanner!',
      'Ensure handbrake cables never cross over the exhaust heat shield; exhaust heat melts the inner nylon cable liner rapidly.',
    ],
    repairSteps: [
      {
        id: 'bkl-1',
        title: 'Inspect All 4 Flexi Hoses Under Steering Lock & Droop',
        detail:
          'Turn front wheels lock-to-lock and check both front flexi hoses for bulges or deep cracking; inspect rear flexi hoses at the torsion beam pivot for tension or dry rot.',
      },
      {
        id: 'bkl-2',
        title: 'Trace Rigid Lines & Handbrake Cable Clips',
        detail:
          'Follow the twin rear hard lines inside the left floor channel checking for corrosion under clips, and verify both handbrake cables glide freely without touching the exhaust.',
      },
    ],
    internNotes:
      'Rule #1 of brake plumbing: grab the 11 mm FLARE-NUT spanner first! Once you round off a soft M10 union nut, a 10-minute job becomes a 2-hour pipe-flaring job.',
    quiz: {
      question: 'Which wrench MUST you use when loosening or tightening M10 brake pipe union nuts?',
      options: [
        'A 6-sided flare-nut (line) spanner to grip 5 flats and prevent rounding',
        'Pliers or vise-grips',
        'An impact wrench with a 12-point socket',
        'An adjustable crescent wrench',
      ],
      correctIndex: 0,
      explanation:
        'Brake pipe nuts are soft and often corroded; a flare-nut spanner wraps around 5 of the 6 hex flats to avoid stripping them.',
    },
  },
  {
    id: 'vacuum-pcv-lines',
    code: 'D4F-VAC-30',
    name: 'Brake Servo Vacuum Hose & PCV Breather Plumbing',
    shortName: 'Vacuum & PCV Hoses',
    system: 'engine',
    summary:
      'Molded engine-vacuum hose with inline one-way check valve feeding the brake booster, plus closed crankcase PCV oil-vapour breather piping from the rocker cover into the intake tract.',
    difficulty: 'Beginner',
    estimatedTime: '20 – 30 min',
    serviceInterval: 'Inspect for splits, soft rubber & oil sludge every service',
    anchor: [-0.12, 0.82, 0.94],
    explodeOffset: [-0.25, 0.78, -0.22],
    cameraOffset: [-1.1, 0.65, 1.15],
    specs: {
      'Brake Servo Hose': 'Thick rigid/rubber vacuum line w/ inline one-way non-return valve',
      'PCV System': 'Integrated baffle in valve cover + breather hose to throttle/intake',
      'Idle Vacuum Reading': '~-0.6 to -0.7 bar (18–21 inHg) steady at warm idle',
    },
    torqueSpecs: [
      { fastener: 'Hose clamps / quick-release clips', value: 'Snug — verify click-lock engagement' },
    ],
    tools: ['Smoke leak tester (or carb spray cautiously)', 'Vacuum gauge', 'Hose pick'],
    commonFaults: [
      'Split brake servo vacuum hose causing BOTH a rock-hard brake pedal AND high/rough hunting idle',
      'Sludged-up PCV breather channel building crankcase pressure and pushing oil past rocker/sump seals',
      'Cracked small intake vacuum nipples triggering P0171 System Too Lean codes',
    ],
    safetyWarnings: [
      'Verify the inline brake servo check valve is oriented with its arrow pointing toward the ENGINE intake manifold — reversing it eliminates brake assist!',
    ],
    repairSteps: [
      {
        id: 'vac-1',
        title: 'Test Brake Servo One-Way Check Valve',
        detail:
          'Pull the vacuum hose check valve and blow through gently (with clean shop air/tester): air must pass ONLY toward the intake manifold and seal tightly toward the brake booster.',
      },
      {
        id: 'vac-2',
        title: 'Inspect PCV Breather Hose for Mayo/Sludge',
        detail:
          'Unclip the crankcase breather hose from the valve cover to the intake duct and check for thick yellow oil-water emulsion (common on short city trips) blocking airflow.',
      },
    ],
    internNotes:
      'If a customer complains of BOTH a hard brake pedal and a rough/high idle at the same time, look straight at the brake booster vacuum hose!',
    quiz: {
      question: 'Which two symptoms occur together when the brake servo vacuum hose splits open?',
      options: [
        'A hard wooden brake pedal AND a rough or high engine idle from unmetered air',
        'Dead headlights and a stuck tailgate',
        'Overheating coolant and slipping clutch',
        'Squealing rear drums and flat tyres',
      ],
      correctIndex: 0,
      explanation:
        'A split booster hose leaks vacuum away from the brake servo (hard pedal) while letting unmetered air rush into the intake manifold (lean rough idle).',
    },
  },
  {
    id: 'engine-sensors-ecu',
    code: 'D4F-SEN-31',
    name: 'Engine ECU, TDC Crank Sensor, MAP, Knock & Loom',
    shortName: 'Sensors & ECU Loom',
    system: 'electrical',
    summary:
      'Engine management brain (ECU) beside the battery plus key D4F sensors: TDC crankshaft sensor on the JH1 bellhousing, MAP sensor on the intake plenum, knock sensor on the rear block, and corrugated main wiring loom.',
    difficulty: 'Intermediate',
    estimatedTime: '25 min (TDC / MAP sensor)',
    serviceInterval: 'Scan OBD-II live data & inspect TDC connector on no-start',
    anchor: [-0.14, 0.72, 1.06],
    explodeOffset: [-0.42, 0.68, 0.12],
    cameraOffset: [-1.2, 0.68, 1.25],
    specs: {
      'TDC Crank Sensor': 'Top of JH1 bellhousing (2× 10 mm bolts) — #1 Renault hot no-start part!',
      'MAP Sensor': 'Clipped into top/side of composite intake plenum',
      'Knock Sensor': 'Bolted to rear engine block wall (20 Nm — torque matters!)',
      'OBD-II Port': 'Inside cabin below centre console / glovebox area',
    },
    torqueSpecs: [
      { fastener: 'TDC crankshaft sensor bolts (2× M6)', value: '10 Nm' },
      { fastener: 'Knock sensor center bolt (M8)', value: '20 Nm', note: 'Exact torque needed for accurate vibration sensing!' },
    ],
    tools: ['OBD-II diagnostic scanner (live RPM & MAP)', '10 mm socket + extension', 'Contact cleaner spray', 'Multimeter'],
    commonFaults: [
      'Engine cranks fine when warm but refuses to fire (zero RPM signal on scanner) = classic Renault TDC sensor / blue-or-black plug corrosion!',
      'Hesitation or flat spot from oil-coated MAP sensor on intake plenum',
      'Chafed engine loom wires where the harness rubs against the battery tray or ECU bracket',
    ],
    safetyWarnings: [
      'Disconnect the 12V negative battery terminal before unplugging the main Engine ECU multi-pin connectors.',
      'Never probe sensor wires by piercing insulation with sharp pins (causes future green copper corrosion) — always back-probe gently from the rear seal.',
    ],
    repairSteps: [
      {
        id: 'sen-1',
        title: 'Diagnose Hot No-Start via Live Cranking RPM',
        detail:
          'Connect OBD-II scanner and watch Engine RPM while cranking: if it stays glued at 0 RPM, inspect/clean or replace the bellhousing TDC crankshaft sensor and upgraded loom pigtail.',
      },
      {
        id: 'sen-2',
        title: 'Check MAP Sensor Reading (KOEO)',
        detail:
          'With Key On Engine Off (KOEO), MAP pressure should read atmospheric (~98–102 kPa / ~1.0 bar), dropping cleanly to ~30–35 kPa at warm idle.',
      },
    ],
    internNotes:
      'Every Renault tech knows the TDC sensor by heart: sits right on top of the gearbox bellhousing, 2× 10 mm bolts, and causes 80% of intermittent hot no-starts!',
    quiz: {
      question: 'A 2012 Twingo II cranks normally when hot but refuses to start, and the OBD scanner shows 0 RPM while cranking. Which sensor is the #1 suspect?',
      options: [
        'The TDC (crankshaft position) sensor mounted on top of the JH1 bellhousing',
        'The rear ABS wheel speed sensor',
        'The windscreen washer level float',
        'The A/C pressure switch',
      ],
      correctIndex: 0,
      explanation:
        'Without a valid crankshaft RPM pulse from the bellhousing TDC sensor, the ECU will not fire the spark plugs or injectors.',
    },
  },
  {
    id: 'ac-compressor-pipes',
    code: 'CN0-ACP-32',
    name: 'A/C Compressor, Condenser & High/Low Pipes',
    shortName: 'A/C Pipes & Comp',
    system: 'cooling',
    summary:
      'Belt-driven A/C compressor low on the front-right of the D4F block, front A/C condenser ahead of the radiator, and aluminum high-pressure (Red H) & low-pressure (Blue L) refrigerant lines entering the firewall.',
    difficulty: 'Advanced',
    estimatedTime: '45 min (A/C regas & leak test)',
    serviceInterval: 'Inspect condenser fins & run A/C 10 min/week year-round to keep seals lubed',
    anchor: [0.46, 0.56, 1.38],
    explodeOffset: [0.78, 0.12, 0.72],
    cameraOffset: [1.35, 0.58, 1.5],
    specs: {
      'Refrigerant Type': 'R134a (check under-bonnet yellow A/C label for exact gram weight, ~430–480 g)',
      'Low-Pressure Port (Blue L)': 'Larger suction pipe returning cool vapour from firewall',
      'High-Pressure Port (Red H)': 'Slim liquid pipe running from condenser to expansion block',
      'Compressor Oil': 'PAG 46 (verify sticker specification)',
    },
    torqueSpecs: [
      { fastener: 'A/C compressor mounting bolts (M8)', value: '24 Nm' },
      { fastener: 'A/C pipe flange bolts (new green HNBR O-rings)', value: '8 – 10 Nm' },
    ],
    tools: ['Certified R134a A/C recovery/recharge machine', 'UV leak detector lamp + glasses', 'Green HNBR A/C O-ring kit'],
    commonFaults: [
      'Stone punctures corroding the bottom rows of the front A/C condenser (visible with UV dye)',
      'Slow leak at aluminum pipe-to-compressor O-rings or Schrader service valve cores',
      'A/C clutch not engaging because low gas pressure tripped the trinary pressure switch',
    ],
    safetyWarnings: [
      'LEGAL & SAFETY RULE: NEVER vent refrigerant to atmosphere! Always evacuate and recover gas with a certified A/C recovery machine while wearing goggles and gloves (frostbite hazard).',
    ],
    repairSteps: [
      {
        id: 'ac-1',
        title: 'Identify High (Red H) & Low (Blue L) Service Ports',
        detail:
          'Locate the Blue Low-Pressure port on the thicker suction line and Red High-Pressure port on the thinner liquid line along the right inner wing before attaching A/C machine couplers.',
      },
      {
        id: 'ac-2',
        title: 'Inspect Front Condenser & Pipe Mounts for Oil Stains',
        detail:
          'Look behind the lower front bumper grille with a UV torch — oily wet dust patches on the condenser fins pinpoint refrigerant leaks immediately.',
      },
    ],
    internNotes:
      'Quick visual trick: refrigerant carries compressor oil with it — so wherever you see greasy damp dirt stuck to an aluminum A/C pipe or condenser corner, you found the leak!',
    quiz: {
      question: 'What is the easiest visual clue that a stone-damaged front A/C condenser or pipe joint is leaking refrigerant?',
      options: [
        'A damp, oily patch of trapped dust (and UV dye glow) around the leak site',
        'Bright blue coolant dripping from the tailpipe',
        'White chalk dust on the rear tyres',
        'A loud buzzing noise from the glovebox',
      ],
      correctIndex: 0,
      explanation:
        'Escaping A/C refrigerant carries PAG compressor oil out with it, creating a telltale greasy dirt patch that glows brightly under a UV lamp.',
    },
  },
];
