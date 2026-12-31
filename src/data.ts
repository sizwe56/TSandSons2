import { JobCategory } from './types';
// @ts-ignore
import plumberWorkingTap from './assets/images/plumber_working_tap_1798543581943.jpg';
// @ts-ignore
import blockedToiletPlumber from './assets/images/plumber_unblocking_toilet_1798543813423.jpg';
// @ts-ignore
import blockedSinkPlumber from './assets/images/blocked_sink_plumber_1782565470586.jpg';
// @ts-ignore
import pipeRepairsPlumber from './assets/images/pipe_repairs_red_black_1798705874693.jpg';
// @ts-ignore
import leakDetectionPlumber from './assets/images/realistic_leak_detection_1798705442277.jpg';
// @ts-ignore
import refurbishedWaterPumpTank from './assets/images/refurbished_water_pump_tank_1798621570563.jpg';

export const PLUMBING_CATEGORIES: JobCategory[] = [
  {
    id: 'general-plumber',
    title: 'Plumber',
    description: 'General plumbing services, maintenance, and diagnostics. Suitable for unspecified leaks, pressure issues, or general plumbing advice.',
    imageUrl: plumberWorkingTap,
    iconName: 'Wrench',
    typicalIssues: [
      'Low water pressure throughout the property',
      'Unidentified water source sounds behind walls',
      'Installation of new taps, valves, or meters',
      'General plumbing inspections and pressure testing'
    ]
  },
  {
    id: 'bathroom-kitchen',
    title: 'Bathroom & Kitchen Plumbing',
    description: 'Expert installations and repairs for all bathroom and kitchen fixtures including taps, showers, bathtubs, sinks, and dishwasher connections.',
    imageUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=800',
    iconName: 'ShowerHead',
    typicalIssues: [
      'Dripping taps and leaking mixers',
      'Clogged showerheads and low shower pressure',
      'New sink installation and sealing',
      'Dishwasher or washing machine water connection leaks'
    ]
  },
  {
    id: 'blocked-toilets',
    title: 'Blocked Toilets',
    description: 'High-priority emergency clearance of obstructed toilets. We restore full flushing and drainage to prevent overflow and sanitary hazards.',
    imageUrl: blockedToiletPlumber,
    iconName: 'Toilet',
    typicalIssues: [
      'Toilet bowl filling with water and about to overflow',
      'Blocked main toilet sewer pipe',
      'Toilet mechanism failure (no flushing power)',
      'Leaking sewer connection seal at the base'
    ]
  },
  {
    id: 'water-pumps',
    title: 'Refurbished Water Pumps',
    description: 'Quality-tested refurbished booster, borehole, sump, and circulation water pumps ready for home or business backup tank systems—priced below new units.',
    imageUrl: refurbishedWaterPumpTank,
    iconName: 'Cpu',
    typicalIssues: [
      'Reconditioned pressure booster pumps with warranty',
      'Refurbished borehole & backup tank pump kits',
      'Tested sump, transfer & pool circulation pumps',
      'Optional delivery & water tank installation'
    ]
  },
  {
    id: 'blocked-sinks',
    title: 'Blocked sinks',
    description: 'Fast clearance of blocked kitchen sinks, bathroom basins, and utility basins. Includes grease trap and U-bend cleaning.',
    imageUrl: blockedSinkPlumber,
    iconName: 'Droplets',
    typicalIssues: [
      'Kitchen sink filled with greasy, standing water',
      'Bad odors rising from the basin drain',
      'Slow draining washbasins or laundry troughs',
      'Sewer backing up through the sink'
    ]
  },
  {
    id: 'pipe-repairs',
    title: 'Water supply Pipe Repairs',
    description: 'Immediate patching or replacement of burst pipes, copper pipes, galvanized steel, and poly-cop fittings to prevent property damage.',
    imageUrl: pipeRepairsPlumber,
    iconName: 'Activity',
    typicalIssues: [
      'Burst pipe spraying water with massive pressure',
      'Coroded joint leaking continuously in the crawlspace',
      'Main municipal pipe leak on your side of the boundary',
      'Frozen or split poly-cop water supply piping'
    ]
  },
  {
    id: 'leak-detection',
    title: 'Water Leak Detection',
    description: 'Non-invasive acoustic, thermal, and tracer gas leak detection to find hidden underground, wall, or slab leaks before they destroy structures.',
    imageUrl: leakDetectionPlumber,
    iconName: 'Search',
    typicalIssues: [
      'Water meter spinning rapidly when all taps are closed',
      'Damp patches or mold appearing on walls or concrete floor',
      'Unexplained spike in your municipal water bill',
      'Sinking paving or damp garden patches without rain'
    ]
  }
];

export const SOUTH_AFRICAN_PROVINCES = [
  'Gauteng',
  'Western Cape',
  'KwaZulu-Natal',
  'Eastern Cape',
  'Free State',
  'Limpopo',
  'Mpumalanga',
  'North West',
  'Northern Cape'
];
