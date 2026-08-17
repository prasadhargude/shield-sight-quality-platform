// Domain types for the Fitwel AI Heat Shield Inspection system.
// These mirror the shapes the future FastAPI backend is expected to return.

export type InspectionOutcome = "PASS" | "FAIL" | "REVIEW";
export type StageStatus = "PASS" | "FAIL" | "WARN" | "SKIPPED";
export type Severity = "LOW" | "MODERATE" | "HIGH" | "CRITICAL";
export type DetectionMethod = "YOLO" | "PATCHCORE" | "GEOMETRY";
export type UserRole = "OPERATOR" | "QUALITY_ENGINEER" | "ADMIN";

export interface BoundingBox {
  /** Normalized 0..1 coordinates relative to image width/height. */
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Part {
  id: string;
  partNumber: string;
  name: string;
  material: string;
  thickness: string;
  dimensions: string;
  tolerance: string;
  status: "ACTIVE" | "INACTIVE" | "DRAFT";
  inspectionProfile: string;
  modelVersion: string;
  lastUpdated: string;
  referenceImage: string;
  cadFile: string;
  config: InspectionConfig;
}

export interface InspectionConfig {
  requiredHoles: number;
  expectedHoles: { id: string; x: number; y: number }[];
  positionToleranceMm: number;
  requiredMountingFeatures: string[];
  requiredClips: number;
  geometryRules: string[];
  surfaceInspectionEnabled: boolean;
  yoloClasses: string[];
  patchcoreThreshold: number;
  decisionThreshold: number;
  reviewThreshold: number;
}

export interface GeometryCheck {
  label: string;
  status: StageStatus;
  detail: string;
}

export interface GeometryResult {
  result: StageStatus;
  holeCount: number;
  expectedHoleCount: number;
  contourScore: number;
  orientationDeg: number;
  checks: GeometryCheck[];
  failedRegions: BoundingBox[];
}

export interface AnomalyResult {
  score: number;
  threshold: number;
  result: StageStatus;
  heatmapRegions: (BoundingBox & { intensity: number })[];
}

export interface DefectResult {
  defectClass: string;
  confidence: number;
  boundingBox: BoundingBox;
  severity: Severity;
  location: string;
}

export interface FusionResult {
  geometryStatus: StageStatus;
  anomalyStatus: StageStatus;
  defectStatus: StageStatus;
  finalStatus: InspectionOutcome;
  reason: string;
}

export interface Inspection {
  id: string;
  partId: string;
  partNumber: string;
  batchId: string;
  timestamp: string;
  operator: string;
  result: InspectionOutcome;
  inspectionTime: number;
  imageUrl: string;
  modelVersion: string;
  camera: string;
  confidence: number;
  geometry: GeometryResult;
  anomaly: AnomalyResult;
  defects: DefectResult[];
  fusion: FusionResult;
}

export interface DefectClass {
  id: string;
  name: string;
  category: string;
  description: string;
  severity: Severity;
  methods: DetectionMethod[];
  enabled: boolean;
  sampleCount: number;
}

export interface AiModel {
  id: string;
  name: string;
  technology: string;
  purpose: string;
  status: "ACTIVE" | "STAGED" | "DISABLED";
  version: string;
  trainedOn: string;
  lastTrained: string;
  classes?: string[];
  metrics: ModelMetrics;
}

export interface ModelMetrics {
  precision: number;
  recall: number;
  f1: number;
  map50?: number;
  map5095?: number;
  auroc?: number;
  falseAcceptanceRate: number;
  falseRejectionRate: number;
  avgInferenceMs: number;
}

export interface Batch {
  id: string;
  productionDate: string;
  partNumber: string;
  total: number;
  passed: number;
  failed: number;
  review: number;
  defectRate: number;
  topDefect: string;
  avgInspectionTime: number;
}

export interface ReviewCase {
  id: string;
  inspectionId: string;
  partNumber: string;
  imageUrl: string;
  prediction: string;
  confidence: number;
  anomalyScore: number;
  status: "REVIEW_REQUIRED" | "RESOLVED";
  raisedAt: string;
}

export interface SystemHealth {
  subsystems: { name: string; status: "OK" | "WARN" | "DOWN"; detail: string }[];
  resources: { name: string; value: number; unit: string }[];
  camera: {
    name: string;
    status: "CONNECTED" | "DISCONNECTED";
    resolution: string;
    fps: number;
    lastFrameSec: number;
    exposure: string;
    brightness: string;
  };
}

export interface DashboardSummary {
  totalInspected: number;
  passed: number;
  failed: number;
  reviewRequired: number;
  passRate: number;
  avgInspectionTime: number;
  defectDistribution: { name: string; value: number }[];
  trend: { date: string; inspections: number; failures: number }[];
}

export interface DatasetStats {
  totalImages: number;
  good: number;
  defective: number;
  annotated: number;
  unannotated: number;
  reviewed: number;
  train: number;
  validation: number;
  test: number;
  classes: { name: string; count: number }[];
}

export interface NotificationItem {
  id: string;
  type: "FAIL" | "REVIEW" | "SYSTEM" | "INFO";
  title: string;
  detail: string;
  time: string;
}

export interface PipelineStage {
  key: string;
  label: string;
  status: "PENDING" | "RUNNING" | "COMPLETE" | "FAILED";
  message: string;
}
