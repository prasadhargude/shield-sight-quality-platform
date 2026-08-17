// Centralized mock data layer.
// DEMO DATA ONLY — not real Fitwel Gasket production statistics.
// Replace by wiring src/services/api.ts to the FastAPI backend.

import heatShieldA from "@/assets/heatshield-a.jpg";
import heatShieldB from "@/assets/heatshield-b.jpg";
import type {
  AiModel,
  Batch,
  DashboardSummary,
  DatasetStats,
  DefectClass,
  Inspection,
  NotificationItem,
  Part,
  ReviewCase,
  SystemHealth,
} from "@/types/inspection";

export const IMAGES = { heatShieldA, heatShieldB };

export const OPERATORS = ["A. Kulkarni", "S. Patil", "R. Deshmukh", "M. Shaikh"];
export const MODEL_VERSIONS = ["v1.4.2", "v1.4.0", "v1.3.7"];

export const parts: Part[] = [
  {
    id: "HS-001",
    partNumber: "HS-001",
    name: "Heat Shield A — Exhaust Manifold",
    material: "Stainless Steel 409",
    thickness: "1.2 mm",
    dimensions: "310 × 224 mm",
    tolerance: "±0.35 mm",
    status: "ACTIVE",
    inspectionProfile: "PROFILE-STD-6H",
    modelVersion: "v1.4.2",
    lastUpdated: "2026-08-11",
    referenceImage: heatShieldA,
    cadFile: "HS-001_rev_C.step",
    config: {
      requiredHoles: 6,
      expectedHoles: [
        { id: "H1", x: 0.13, y: 0.22 },
        { id: "H2", x: 0.81, y: 0.22 },
        { id: "H3", x: 0.88, y: 0.49 },
        { id: "H4", x: 0.19, y: 0.6 },
        { id: "H5", x: 0.34, y: 0.85 },
        { id: "H6", x: 0.71, y: 0.85 },
      ],
      positionToleranceMm: 0.35,
      requiredMountingFeatures: ["Flange edge", "Embossed rib set", "Locating notch"],
      requiredClips: 2,
      geometryRules: [
        "Hole count must equal 6",
        "Hole centre deviation ≤ 0.35 mm",
        "Outer contour IoU ≥ 0.985 vs reference",
        "Orientation deviation ≤ 1.5°",
      ],
      surfaceInspectionEnabled: true,
      yoloClasses: ["Scratch", "Dent", "Crack", "Burr", "Missing clip"],
      patchcoreThreshold: 0.75,
      decisionThreshold: 0.85,
      reviewThreshold: 0.65,
    },
  },
  {
    id: "HS-002",
    partNumber: "HS-002",
    name: "Heat Shield B — Underbody",
    material: "Aluminium 1050",
    thickness: "0.8 mm",
    dimensions: "268 × 190 mm",
    tolerance: "±0.4 mm",
    status: "ACTIVE",
    inspectionProfile: "PROFILE-STD-5H",
    modelVersion: "v1.4.2",
    lastUpdated: "2026-08-09",
    referenceImage: heatShieldB,
    cadFile: "HS-002_rev_A.step",
    config: {
      requiredHoles: 5,
      expectedHoles: [
        { id: "H1", x: 0.56, y: 0.16 },
        { id: "H2", x: 0.9, y: 0.52 },
        { id: "H3", x: 0.11, y: 0.67 },
        { id: "H4", x: 0.49, y: 0.79 },
        { id: "H5", x: 0.78, y: 0.81 },
      ],
      positionToleranceMm: 0.4,
      requiredMountingFeatures: ["Flange edge", "Drawn pocket"],
      requiredClips: 1,
      geometryRules: [
        "Hole count must equal 5",
        "Hole centre deviation ≤ 0.40 mm",
        "Outer contour IoU ≥ 0.98 vs reference",
      ],
      surfaceInspectionEnabled: true,
      yoloClasses: ["Scratch", "Dent", "Burr"],
      patchcoreThreshold: 0.72,
      decisionThreshold: 0.85,
      reviewThreshold: 0.62,
    },
  },
  {
    id: "HS-003",
    partNumber: "HS-003",
    name: "Heat Shield C — Turbo Cover",
    material: "Aluminised Steel",
    thickness: "1.0 mm",
    dimensions: "196 × 172 mm",
    tolerance: "±0.3 mm",
    status: "DRAFT",
    inspectionProfile: "PROFILE-DRAFT",
    modelVersion: "v1.3.7",
    lastUpdated: "2026-07-30",
    referenceImage: heatShieldA,
    cadFile: "HS-003_rev_0.step",
    config: {
      requiredHoles: 4,
      expectedHoles: [
        { id: "H1", x: 0.2, y: 0.2 },
        { id: "H2", x: 0.8, y: 0.2 },
        { id: "H3", x: 0.2, y: 0.8 },
        { id: "H4", x: 0.8, y: 0.8 },
      ],
      positionToleranceMm: 0.3,
      requiredMountingFeatures: ["Flange edge"],
      requiredClips: 0,
      geometryRules: ["Hole count must equal 4"],
      surfaceInspectionEnabled: false,
      yoloClasses: ["Scratch", "Dent"],
      patchcoreThreshold: 0.8,
      decisionThreshold: 0.85,
      reviewThreshold: 0.6,
    },
  },
];

const geoPass = (holes: number) => ({
  result: "PASS" as const,
  holeCount: holes,
  expectedHoleCount: holes,
  contourScore: 0.993,
  orientationDeg: 0.4,
  checks: [
    { label: "Hole count", status: "PASS" as const, detail: `${holes} / ${holes}` },
    { label: "Hole position", status: "PASS" as const, detail: "max dev 0.11 mm" },
    { label: "Outer contour", status: "PASS" as const, detail: "IoU 0.993" },
    { label: "Orientation", status: "PASS" as const, detail: "0.4°" },
    { label: "Mounting features", status: "PASS" as const, detail: "3 / 3 present" },
  ],
  failedRegions: [],
});

function makeInspection(over: Partial<Inspection> & Pick<Inspection, "id">): Inspection {
  const base: Inspection = {
    id: over.id,
    partId: "HS-001",
    partNumber: "HS-001",
    batchId: "B-2026-0812",
    timestamp: "2026-08-17T09:41:22Z",
    operator: OPERATORS[0]!,
    result: "PASS",
    inspectionTime: 0.42,
    imageUrl: heatShieldA,
    modelVersion: "v1.4.2",
    camera: "Camera 01",
    confidence: 0.991,
    geometry: geoPass(6),
    anomaly: { score: 0.18, threshold: 0.75, result: "PASS", heatmapRegions: [] },
    defects: [],
    fusion: {
      geometryStatus: "PASS",
      anomalyStatus: "PASS",
      defectStatus: "PASS",
      finalStatus: "PASS",
      reason: "All configured inspection criteria satisfied.",
    },
  };
  return { ...base, ...over };
}

export const failScratch = makeInspection({
  id: "INS-2026-000124",
  partNumber: "HS-002",
  partId: "HS-002",
  imageUrl: heatShieldB,
  result: "FAIL",
  confidence: 0.973,
  inspectionTime: 0.48,
  operator: OPERATORS[1]!,
  geometry: geoPass(5),
  anomaly: {
    score: 0.91,
    threshold: 0.75,
    result: "FAIL",
    heatmapRegions: [
      { x: 0.47, y: 0.28, w: 0.34, h: 0.16, intensity: 0.91 },
      { x: 0.62, y: 0.48, w: 0.12, h: 0.1, intensity: 0.54 },
    ],
  },
  defects: [
    {
      defectClass: "Scratch",
      confidence: 0.973,
      boundingBox: { x: 0.48, y: 0.27, w: 0.33, h: 0.16 },
      severity: "MODERATE",
      location: "Upper-right surface",
    },
  ],
  fusion: {
    geometryStatus: "PASS",
    anomalyStatus: "FAIL",
    defectStatus: "FAIL",
    finalStatus: "FAIL",
    reason:
      "Final decision: FAIL because a surface anomaly was detected (score 0.91 > threshold 0.75) and classified as a Scratch with 97.3% confidence.",
  },
});

export const failMissingHole = makeInspection({
  id: "INS-2026-000121",
  result: "FAIL",
  confidence: 0.988,
  inspectionTime: 0.44,
  operator: OPERATORS[2]!,
  geometry: {
    result: "FAIL",
    holeCount: 5,
    expectedHoleCount: 6,
    contourScore: 0.991,
    orientationDeg: 0.6,
    checks: [
      { label: "Hole count", status: "FAIL", detail: "5 / 6 — H4 not detected" },
      { label: "Hole position", status: "PASS", detail: "max dev 0.14 mm" },
      { label: "Outer contour", status: "PASS", detail: "IoU 0.991" },
      { label: "Orientation", status: "PASS", detail: "0.6°" },
      { label: "Mounting features", status: "PASS", detail: "3 / 3 present" },
    ],
    failedRegions: [{ x: 0.13, y: 0.53, w: 0.14, h: 0.16 }],
  },
  fusion: {
    geometryStatus: "FAIL",
    anomalyStatus: "PASS",
    defectStatus: "PASS",
    finalStatus: "FAIL",
    reason:
      "Final decision: FAIL because geometric inspection found 5 of 6 required holes — mounting hole H4 is missing.",
  },
});

export const reviewAnomaly = makeInspection({
  id: "INS-2026-000119",
  result: "REVIEW",
  confidence: 0.58,
  inspectionTime: 0.51,
  operator: OPERATORS[3]!,
  imageUrl: heatShieldB,
  partId: "HS-002",
  partNumber: "HS-002",
  geometry: geoPass(5),
  anomaly: {
    score: 0.61,
    threshold: 0.75,
    result: "WARN",
    heatmapRegions: [{ x: 0.3, y: 0.55, w: 0.18, h: 0.14, intensity: 0.61 }],
  },
  defects: [
    {
      defectClass: "Scratch",
      confidence: 0.58,
      boundingBox: { x: 0.31, y: 0.56, w: 0.16, h: 0.12 },
      severity: "LOW",
      location: "Lower-left surface",
    },
  ],
  fusion: {
    geometryStatus: "PASS",
    anomalyStatus: "WARN",
    defectStatus: "WARN",
    finalStatus: "REVIEW",
    reason:
      "AI confidence is below the automatic decision threshold. Human verification required.",
  },
});

export const failDeformation = makeInspection({
  id: "INS-2026-000117",
  result: "FAIL",
  confidence: 0.94,
  inspectionTime: 0.53,
  geometry: {
    result: "FAIL",
    holeCount: 6,
    expectedHoleCount: 6,
    contourScore: 0.912,
    orientationDeg: 3.8,
    checks: [
      { label: "Hole count", status: "PASS", detail: "6 / 6" },
      { label: "Hole position", status: "FAIL", detail: "max dev 1.24 mm (limit 0.35)" },
      { label: "Outer contour", status: "FAIL", detail: "IoU 0.912 (limit 0.985)" },
      { label: "Orientation", status: "FAIL", detail: "3.8° (limit 1.5°)" },
      { label: "Mounting features", status: "PASS", detail: "3 / 3 present" },
    ],
    failedRegions: [
      { x: 0.08, y: 0.12, w: 0.3, h: 0.34 },
      { x: 0.6, y: 0.6, w: 0.28, h: 0.3 },
    ],
  },
  anomaly: {
    score: 0.68,
    threshold: 0.75,
    result: "WARN",
    heatmapRegions: [{ x: 0.1, y: 0.14, w: 0.26, h: 0.3, intensity: 0.68 }],
  },
  fusion: {
    geometryStatus: "FAIL",
    anomalyStatus: "WARN",
    defectStatus: "PASS",
    finalStatus: "FAIL",
    reason:
      "Final decision: FAIL because outer contour and orientation deviate beyond configured geometric tolerance (deformation).",
  },
});

export const passGood = makeInspection({ id: "INS-2026-000125" });

export const demoScenarios = [
  { id: "demo-1", label: "Demo 1 — Good heat shield", inspection: passGood },
  { id: "demo-2", label: "Demo 2 — Surface scratch", inspection: failScratch },
  { id: "demo-3", label: "Demo 3 — Missing hole", inspection: failMissingHole },
  { id: "demo-4", label: "Demo 4 — Unknown anomaly", inspection: reviewAnomaly },
  { id: "demo-5", label: "Demo 5 — Geometry deformation", inspection: failDeformation },
];

const defectPool = ["Scratch", "Dent", "Burr", "Crack", "Missing clip", "—"];

function generatedHistory(): Inspection[] {
  const out: Inspection[] = [];
  for (let i = 0; i < 48; i++) {
    const seed = (i * 37) % 100;
    const result = seed < 74 ? "PASS" : seed < 92 ? "FAIL" : "REVIEW";
    const template =
      result === "PASS" ? passGood : result === "FAIL" ? failScratch : reviewAnomaly;
    const part = parts[i % 2]!;
    const day = 17 - (i % 12);
    out.push({
      ...template,
      id: `INS-2026-${String(115 - i).padStart(6, "0")}`,
      partId: part.id,
      partNumber: part.partNumber,
      imageUrl: part.referenceImage,
      batchId: `B-2026-08${String(4 + (i % 9)).padStart(2, "0")}`,
      operator: OPERATORS[i % OPERATORS.length]!,
      modelVersion: MODEL_VERSIONS[i % 3]!,
      result: result as Inspection["result"],
      confidence: 0.55 + ((seed * 7) % 45) / 100,
      inspectionTime: Number((0.38 + ((seed * 3) % 22) / 100).toFixed(2)),
      timestamp: `2026-08-${String(day).padStart(2, "0")}T${String(7 + (i % 11)).padStart(2, "0")}:${String((i * 13) % 60).padStart(2, "0")}:10Z`,
      defects:
        result === "PASS"
          ? []
          : [
              {
                ...template.defects[0]!,
                defectClass: defectPool[i % 5]!,
              },
            ],
    });
  }
  return out;
}

export const inspections: Inspection[] = [
  failScratch,
  passGood,
  failMissingHole,
  reviewAnomaly,
  failDeformation,
  ...generatedHistory(),
];

export const currentInspection = failScratch;

export const defectClasses: DefectClass[] = [
  {
    id: "d-scratch",
    name: "Scratch",
    category: "Surface defect",
    description: "Linear surface abrasion in the coating or base metal.",
    severity: "MODERATE",
    methods: ["YOLO", "PATCHCORE"],
    enabled: true,
    sampleCount: 125,
  },
  {
    id: "d-dent",
    name: "Dent",
    category: "Surface deformation",
    description: "Localised depression caused by impact or handling.",
    severity: "HIGH",
    methods: ["YOLO", "PATCHCORE"],
    enabled: true,
    sampleCount: 82,
  },
  {
    id: "d-crack",
    name: "Crack",
    category: "Structural defect",
    description: "Material separation, typically at a formed radius.",
    severity: "CRITICAL",
    methods: ["YOLO"],
    enabled: true,
    sampleCount: 24,
  },
  {
    id: "d-burr",
    name: "Burr",
    category: "Edge defect",
    description: "Raised material on a trimmed or pierced edge.",
    severity: "LOW",
    methods: ["YOLO", "GEOMETRY"],
    enabled: true,
    sampleCount: 140,
  },
  {
    id: "d-missing",
    name: "Missing feature",
    category: "Geometric / assembly defect",
    description: "Required hole, clip or mounting feature not present.",
    severity: "CRITICAL",
    methods: ["GEOMETRY"],
    enabled: true,
    sampleCount: 37,
  },
  {
    id: "d-unknown",
    name: "Unknown anomaly",
    category: "Unclassified",
    description: "Surface region flagged by the anomaly model without a known class.",
    severity: "MODERATE",
    methods: ["PATCHCORE"],
    enabled: true,
    sampleCount: 61,
  },
];

export const models: AiModel[] = [
  {
    id: "m-geometry",
    name: "Geometry Engine",
    technology: "OpenCV",
    purpose: "Dimensional and geometric inspection against reference/CAD",
    status: "ACTIVE",
    version: "1.2",
    trainedOn: "Rule-based — reference templates per part",
    lastTrained: "2026-07-22",
    metrics: {
      precision: 0.981,
      recall: 0.974,
      f1: 0.977,
      falseAcceptanceRate: 0.012,
      falseRejectionRate: 0.019,
      avgInferenceMs: 42,
    },
  },
  {
    id: "m-anomaly",
    name: "Anomaly Model",
    technology: "PatchCore (Anomalib)",
    purpose: "Unknown surface anomaly detection, trained on good parts",
    status: "ACTIVE",
    version: "1.4",
    trainedOn: "500 GOOD samples",
    lastTrained: "2026-08-05",
    metrics: {
      precision: 0.93,
      recall: 0.951,
      f1: 0.94,
      auroc: 0.982,
      falseAcceptanceRate: 0.031,
      falseRejectionRate: 0.048,
      avgInferenceMs: 128,
    },
  },
  {
    id: "m-defect",
    name: "Defect Detector",
    technology: "YOLO11-n",
    purpose: "Known labelled defect detection and localisation",
    status: "ACTIVE",
    version: "2.1",
    trainedOn: "1,842 annotated images",
    lastTrained: "2026-08-12",
    classes: ["Scratch", "Dent", "Crack", "Burr"],
    metrics: {
      precision: 0.946,
      recall: 0.912,
      f1: 0.929,
      map50: 0.938,
      map5095: 0.716,
      falseAcceptanceRate: 0.027,
      falseRejectionRate: 0.041,
      avgInferenceMs: 96,
    },
  },
];

export const batches: Batch[] = [
  {
    id: "B-2026-0812",
    productionDate: "2026-08-12",
    partNumber: "HS-001",
    total: 320,
    passed: 305,
    failed: 12,
    review: 3,
    defectRate: 3.75,
    topDefect: "Scratch",
    avgInspectionTime: 0.46,
  },
  {
    id: "B-2026-0810",
    productionDate: "2026-08-10",
    partNumber: "HS-002",
    total: 285,
    passed: 268,
    failed: 14,
    review: 3,
    defectRate: 4.91,
    topDefect: "Burr",
    avgInspectionTime: 0.49,
  },
  {
    id: "B-2026-0808",
    productionDate: "2026-08-08",
    partNumber: "HS-001",
    total: 340,
    passed: 329,
    failed: 9,
    review: 2,
    defectRate: 2.65,
    topDefect: "Dent",
    avgInspectionTime: 0.44,
  },
  {
    id: "B-2026-0805",
    productionDate: "2026-08-05",
    partNumber: "HS-002",
    total: 305,
    passed: 292,
    failed: 9,
    review: 4,
    defectRate: 2.95,
    topDefect: "Scratch",
    avgInspectionTime: 0.51,
  },
];

export const dashboard: DashboardSummary = {
  totalInspected: 1250,
  passed: 1194,
  failed: 56,
  reviewRequired: 12,
  passRate: 95.52,
  avgInspectionTime: 0.48,
  defectDistribution: [
    { name: "Scratch", value: 32 },
    { name: "Dent", value: 21 },
    { name: "Burr", value: 18 },
    { name: "Crack", value: 9 },
    { name: "Missing feature", value: 8 },
    { name: "Other", value: 12 },
  ],
  trend: [
    { date: "Aug 11", inspections: 182, failures: 9 },
    { date: "Aug 12", inspections: 205, failures: 12 },
    { date: "Aug 13", inspections: 194, failures: 7 },
    { date: "Aug 14", inspections: 176, failures: 11 },
    { date: "Aug 15", inspections: 168, failures: 6 },
    { date: "Aug 16", inspections: 158, failures: 5 },
    { date: "Aug 17", inspections: 167, failures: 6 },
  ],
};

export const dataset: DatasetStats = {
  totalImages: 2412,
  good: 1180,
  defective: 908,
  annotated: 1842,
  unannotated: 570,
  reviewed: 324,
  train: 1689,
  validation: 362,
  test: 361,
  classes: [
    { name: "Scratch", count: 125 },
    { name: "Dent", count: 82 },
    { name: "Crack", count: 24 },
    { name: "Burr", count: 140 },
    { name: "Missing clip", count: 37 },
    { name: "Unknown anomaly", count: 61 },
  ],
};

export const reviewQueue: ReviewCase[] = [
  {
    id: "RQ-0031",
    inspectionId: "INS-2026-000119",
    partNumber: "HS-002",
    imageUrl: heatShieldB,
    prediction: "Scratch",
    confidence: 0.58,
    anomalyScore: 0.61,
    status: "REVIEW_REQUIRED",
    raisedAt: "2026-08-17T08:12:00Z",
  },
  {
    id: "RQ-0030",
    inspectionId: "INS-2026-000112",
    partNumber: "HS-001",
    imageUrl: heatShieldA,
    prediction: "Unknown anomaly",
    confidence: 0.44,
    anomalyScore: 0.69,
    status: "REVIEW_REQUIRED",
    raisedAt: "2026-08-16T15:47:00Z",
  },
  {
    id: "RQ-0029",
    inspectionId: "INS-2026-000104",
    partNumber: "HS-001",
    imageUrl: heatShieldA,
    prediction: "Dent",
    confidence: 0.62,
    anomalyScore: 0.58,
    status: "REVIEW_REQUIRED",
    raisedAt: "2026-08-16T11:03:00Z",
  },
  {
    id: "RQ-0028",
    inspectionId: "INS-2026-000098",
    partNumber: "HS-002",
    imageUrl: heatShieldB,
    prediction: "Burr",
    confidence: 0.55,
    anomalyScore: 0.52,
    status: "REVIEW_REQUIRED",
    raisedAt: "2026-08-15T18:20:00Z",
  },
];

export const systemHealth: SystemHealth = {
  subsystems: [
    { name: "Camera", status: "OK", detail: "CONNECTED — Camera 01" },
    { name: "Lighting", status: "OK", detail: "ACTIVE — dome, 78% output" },
    { name: "AI Engine", status: "OK", detail: "READY — 3 models loaded" },
    { name: "Backend", status: "OK", detail: "ONLINE — 12 ms latency" },
    { name: "Database", status: "OK", detail: "CONNECTED — 1,250 records" },
    { name: "API", status: "OK", detail: "ONLINE — v1" },
  ],
  resources: [
    { name: "Storage", value: 78, unit: "%" },
    { name: "CPU", value: 42, unit: "%" },
    { name: "Memory", value: 61, unit: "%" },
    { name: "GPU", value: 67, unit: "%" },
  ],
  camera: {
    name: "Camera 01",
    status: "CONNECTED",
    resolution: "1920 × 1080",
    fps: 30,
    lastFrameSec: 0.2,
    exposure: "Auto",
    brightness: "Normal",
  },
};

export const notifications: NotificationItem[] = [
  {
    id: "n1",
    type: "FAIL",
    title: "Inspection failed",
    detail: "INS-2026-000124 · HS-002 · Scratch (97.3%)",
    time: "2 min ago",
  },
  {
    id: "n2",
    type: "REVIEW",
    title: "Review required",
    detail: "INS-2026-000119 · confidence below decision threshold",
    time: "18 min ago",
  },
  {
    id: "n3",
    type: "SYSTEM",
    title: "Storage low",
    detail: "Image archive volume at 78% capacity",
    time: "1 h ago",
  },
  {
    id: "n4",
    type: "INFO",
    title: "Model update available",
    detail: "Defect Detector v2.2 staged for validation",
    time: "3 h ago",
  },
];
