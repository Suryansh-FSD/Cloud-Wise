"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { WORKLOAD_TEMPLATES } from "@/config/cloud-config";
import { evaluateWorkload } from "@/lib/estimate";
import type { EstimateResponse, WorkloadInput } from "@/lib/types";

const DEFAULT_TEMPLATE = WORKLOAD_TEMPLATES["College ERP"];

const DEFAULT_WORKLOAD: WorkloadInput = {
  workloadName: "ABES Campus ERP",
  users: DEFAULT_TEMPLATE.defaultUsers,
  workloadType: DEFAULT_TEMPLATE.type,
  trafficCurve: [...DEFAULT_TEMPLATE.trafficCurve],
  storageGb: DEFAULT_TEMPLATE.defaultStorageGb,
  dataOutGb: DEFAULT_TEMPLATE.defaultDataOutGb,
  osControlRequired: DEFAULT_TEMPLATE.defaultOsControlRequired,
  campusDataRequired: DEFAULT_TEMPLATE.defaultCampusDataRequired,
};

interface WorkloadContextValue {
  workload: WorkloadInput;
  estimate: EstimateResponse;
  setWorkload: (next: WorkloadInput) => void;
  resetToDefault: () => void;
}

const WorkloadContext = createContext<WorkloadContextValue | null>(null);

export function WorkloadProvider({ children }: { children: React.ReactNode }) {
  const [workload, setWorkloadState] = useState<WorkloadInput>(DEFAULT_WORKLOAD);

  const setWorkload = useCallback((next: WorkloadInput) => {
    setWorkloadState({
      ...next,
      trafficCurve: [...next.trafficCurve],
    });
  }, []);

  const resetToDefault = useCallback(() => {
    setWorkloadState(DEFAULT_WORKLOAD);
  }, []);

  const estimate = useMemo(() => evaluateWorkload(workload), [workload]);

  return (
    <WorkloadContext.Provider
      value={{ workload, estimate, setWorkload, resetToDefault }}
    >
      {children}
    </WorkloadContext.Provider>
  );
}

export function useWorkload() {
  const ctx = useContext(WorkloadContext);
  if (!ctx) {
    throw new Error("useWorkload must be used inside WorkloadProvider");
  }
  return ctx;
}
