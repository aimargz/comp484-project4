// Geographic rectangles in degrees and corresponding boxes on the simplified practice plan.
// Each box includes the building's main footprint and a small amount of edge tolerance.
export const landmarks = [
  {
    name: "University Library",
    clue: "The broad front steps face the lawn in the middle of campus.",
    bounds: { north: 34.24058, south: 34.23991, west: -118.52994, east: -118.52865 },
    sketch: [361, 214, 495, 273]
  },
  {
    name: "Manzanita Hall",
    clue: "Look for the home of Cinema and Television Arts near the south end of campus.",
    bounds: { north: 34.23771, south: 34.23700, west: -118.53046, east: -118.52968 },
    sketch: [276, 474, 360, 529]
  },
  {
    name: "Jacaranda Hall",
    clue: "Engineering and computer science share this building north of the library.",
    bounds: { north: 34.24245, south: 34.24116, west: -118.52946, east: -118.52789 },
    sketch: [418, 77, 556, 163]
  },
  {
    name: "Bayramian Hall",
    clue: "Students visit Admissions and Records here, west of the library.",
    bounds: { north: 34.24066, south: 34.23998, west: -118.53128, east: -118.53031 },
    sketch: [218, 213, 319, 270]
  },
  {
    // Provisional fifth stop until the class assignment sheet is confirmed.
    name: "Sierra Hall",
    clue: "Its long classroom wing is on the west side of Sierra Quad.",
    bounds: { north: 34.23862, south: 34.23823, west: -118.53161, east: -118.53034 },
    sketch: [205, 385, 318, 413]
  }
];
