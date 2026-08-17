// Service layer. UI components must go through this module, never through mocks
// directly. Swap the bodies for `fetch(`${API_BASE}/...`)` when FastAPI is live.
//
//   GET  /api/dashboard            GET  /api/parts            GET /api/parts/{partId}
//   POST /api/inspection/start     POST /api/inspection/{id}/result
//   GET  /api/inspections          GET  /api/inspections/{id} GET /api/analytics
//   GET  /api/models               GET  /api/defects          GET /api/review-queue
//   POST /api/review/{id}          POST /api/reports/generate GET /api/system-health

import * as mock from "@/mocks/data";
import type {
  AiModel,
  Batch,
  DashboardSummary,
  DatasetStats,
  DefectClass,
  Inspection,
  InspectionOutcome,
  NotificationItem,
  Part,
  ReviewCase,
  SystemHealth,
} from "@/types/inspection";

export const API_BASE = "/api";
/** Flip to false once the FastAPI backend is reachable. */
export const USING_MOCK_DATA = true;

const delay = <T>(value: T, ms = 120): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

export interface InspectionQuery {
  search?: string;
  partNumber?: string;
  result?: InspectionOutcome | "ALL";
  defect?: string;
  operator?: string;
  batchId?: string;
  modelVersion?: string;
  from?: string;
  to?: string;
}

export const api = {
  getDashboard: (): Promise<DashboardSummary> => delay(mock.dashboard),

  getCurrentInspection: (): Promise<Inspection> => delay(mock.currentInspection),

  getParts: (): Promise<Part[]> => delay(mock.parts),

  getPart: (partId: string): Promise<Part | undefined> =>
    delay(mock.parts.find((p) => p.id === partId)),

  getInspections: (q: InspectionQuery = {}): Promise<Inspection[]> => {
    const term = q.search?.trim().toLowerCase();
    const rows = mock.inspections.filter((i) => {
      if (term && !`${i.id} ${i.partNumber} ${i.batchId}`.toLowerCase().includes(term))
        return false;
      if (q.partNumber && q.partNumber !== "ALL" && i.partNumber !== q.partNumber) return false;
      if (q.result && q.result !== "ALL" && i.result !== q.result) return false;
      if (q.operator && q.operator !== "ALL" && i.operator !== q.operator) return false;
      if (q.batchId && q.batchId !== "ALL" && i.batchId !== q.batchId) return false;
      if (q.modelVersion && q.modelVersion !== "ALL" && i.modelVersion !== q.modelVersion)
        return false;
      if (q.defect && q.defect !== "ALL") {
        const names = i.defects.map((d) => d.defectClass);
        if (q.defect === "NONE" ? names.length > 0 : !names.includes(q.defect)) return false;
      }
      if (q.from && i.timestamp < q.from) return false;
      if (q.to && i.timestamp > q.to) return false;
      return true;
    });
    return delay(rows);
  },

  getInspection: (id: string): Promise<Inspection | undefined> =>
    delay(mock.inspections.find((i) => i.id === id)),

  /** POST /api/inspection/start — returns the inspection the station will produce. */
  startInspection: (scenarioId: string): Promise<Inspection> => {
    const scenario =
      mock.demoScenarios.find((s) => s.id === scenarioId) ?? mock.demoScenarios[0];
    return delay(scenario.inspection, 60);
  },

  /** POST /api/inspection/{id}/result — persist an operator-confirmed result. */
  saveInspectionResult: (id: string): Promise<{ ok: true; id: string }> =>
    delay({ ok: true as const, id }, 250),

  getModels: (): Promise<AiModel[]> => delay(mock.models),

  getDefects: (): Promise<DefectClass[]> => delay(mock.defectClasses),

  getDataset: (): Promise<DatasetStats> => delay(mock.dataset),

  getBatches: (): Promise<Batch[]> => delay(mock.batches),

  getReviewQueue: (): Promise<ReviewCase[]> => delay(mock.reviewQueue),

  /** POST /api/review/{id} — records the human decision for retraining. */
  submitReview: (
    id: string,
    decision: "PASS" | "DEFECT" | "REINSPECT",
    reason?: string,
  ): Promise<{ ok: true; addedToDataset: boolean }> =>
    delay({ ok: true as const, addedToDataset: decision === "DEFECT" }, 250, ) as Promise<{
      ok: true;
      addedToDataset: boolean;
    }>,

  getSystemHealth: (): Promise<SystemHealth> => delay(mock.systemHealth),

  getNotifications: (): Promise<NotificationItem[]> => delay(mock.notifications),

  getDemoScenarios: () => mock.demoScenarios,

  generateReport: (): Promise<{ ok: true; generatedAt: string }> =>
    delay({ ok: true as const, generatedAt: new Date().toISOString() }, 400),
};
