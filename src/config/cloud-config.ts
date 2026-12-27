/**
 * Central ABES Cloud Hackathon 2026 (Problem 2) Configuration
 *
 * All system parameters, rate-card prices, and workload traffic templates
 * live in this single source of truth. Never duplicate pricing constants
 * across UI components, API routes, or calculation engines.
 */

export const ABES_SYSTEM_PARAMS = {
  /** Target CPU/throughput utilisation threshold (70%) */
  TARGET_UTILISATION: 0.7,
  /** Minimum number of running compute instances */
  MIN_INSTANCES: 1,
  /** Provisioning delay in hours before a newly requested instance can serve traffic */
  SCALE_UP_DELAY_HOURS: 1,
  /** Standard billing hours per month */
  MONTHLY_HOURS: 720,
  /** Standard billing days per month */
  MONTHLY_DAYS: 30,
  /** On-premise hardware amortisation period in months */
  ON_PREM_AMORTISATION_MONTHS: 36,
  /** Currency symbol & code */
  CURRENCY_SYMBOL: "₹",
  CURRENCY_CODE: "INR",
} as const;

export type IaasVmSize = "small" | "medium" | "large";

export interface IaasVmSpec {
  id: IaasVmSize;
  label: string;
  hourlyPriceInr: number;
  capacityReqPerSec: number;
  effectiveCapacityReqPerSec: number;
}

export const ABES_RATE_CARD = {
  iaasVms: {
    small: {
      id: "small",
      label: "IaaS VM Small",
      hourlyPriceInr: 4,
      capacityReqPerSec: 100,
      effectiveCapacityReqPerSec: 100 * ABES_SYSTEM_PARAMS.TARGET_UTILISATION,
    },
    medium: {
      id: "medium",
      label: "IaaS VM Medium",
      hourlyPriceInr: 8,
      capacityReqPerSec: 200,
      effectiveCapacityReqPerSec: 200 * ABES_SYSTEM_PARAMS.TARGET_UTILISATION,
    },
    large: {
      id: "large",
      label: "IaaS VM Large",
      hourlyPriceInr: 16,
      capacityReqPerSec: 400,
      effectiveCapacityReqPerSec: 400 * ABES_SYSTEM_PARAMS.TARGET_UTILISATION,
    },
  } satisfies Record<IaasVmSize, IaasVmSpec>,

  /** Reserved IaaS offers a 40% discount across all VM sizes (pay 60% of on-demand) */
  reservedIaasDiscount: 0.4,
  reservedIaasMultiplier: 0.6,

  /** PaaS managed instance */
  paas: {
    label: "PaaS Instance",
    hourlyPriceInr: 6,
    capacityReqPerSec: 150,
    effectiveCapacityReqPerSec: 150 * ABES_SYSTEM_PARAMS.TARGET_UTILISATION,
  },

  /** SaaS per-user monthly subscription */
  saas: {
    label: "SaaS Subscription",
    monthlyPricePerUserInr: 150,
    capacityDescription: "Unlimited",
  },

  /** On-premise server hardware + monthly maintenance */
  onPremise: {
    label: "On-Premise Server",
    oneTimeCapexInr: 240_000,
    monthlyMaintenanceInr: 3_000,
    capacityReqPerSec: 400,
    effectiveCapacityReqPerSec: 400 * ABES_SYSTEM_PARAMS.TARGET_UTILISATION,
    amortisedMonthlyHardwareInr:
      240_000 / ABES_SYSTEM_PARAMS.ON_PREM_AMORTISATION_MONTHS,
  },

  /** Storage and egress data transfer */
  storagePerGbMonthInr: 2,
  dataTransferOutPerGbInr: 5,
} as const;

export const WORKLOAD_TYPES = [
  "College ERP",
  "Food Delivery",
  "E-commerce",
  "Video Streaming",
  "Campus Portal",
  "Custom Workload",
] as const;

export type WorkloadType = (typeof WORKLOAD_TYPES)[number];

export interface WorkloadTemplate {
  type: WorkloadType;
  description: string;
  defaultUsers: number;
  defaultStorageGb: number;
  defaultDataOutGb: number;
  defaultOsControlRequired: boolean;
  defaultCampusDataRequired: boolean;
  /** 24 hourly request/sec values (index 0 = 00:00, index 23 = 23:00) */
  trafficCurve: readonly number[];
}

export const WORKLOAD_TEMPLATES: Record<WorkloadType, WorkloadTemplate> = {
  "College ERP": {
    type: "College ERP",
    description:
      "Academic administration, attendance, and grading with daytime campus hours peak.",
    defaultUsers: 1200,
    defaultStorageGb: 250,
    defaultDataOutGb: 180,
    defaultOsControlRequired: false,
    defaultCampusDataRequired: true,
    trafficCurve: [
      12, 8, 6, 5, 8, 18, 45, 95, 165, 220, 240, 210, 185, 205, 230, 195, 140,
      90, 60, 45, 35, 28, 20, 15,
    ],
  },
  "Food Delivery": {
    type: "Food Delivery",
    description:
      "Hyperlocal ordering platform with sharp lunch (12–14h) and dinner (19–22h) spikes.",
    defaultUsers: 850,
    defaultStorageGb: 120,
    defaultDataOutGb: 320,
    defaultOsControlRequired: false,
    defaultCampusDataRequired: false,
    trafficCurve: [
      20, 12, 8, 6, 8, 15, 30, 65, 90, 110, 145, 260, 310, 275, 140, 95, 115,
      180, 290, 360, 340, 250, 130, 55,
    ],
  },
  "E-commerce": {
    type: "E-commerce",
    description:
      "Online storefront with steady daytime browsing and heavy evening checkout traffic.",
    defaultUsers: 1500,
    defaultStorageGb: 400,
    defaultDataOutGb: 650,
    defaultOsControlRequired: false,
    defaultCampusDataRequired: false,
    trafficCurve: [
      35, 22, 15, 12, 14, 25, 45, 80, 120, 155, 180, 195, 205, 190, 210, 225,
      250, 290, 340, 380, 410, 350, 210, 95,
    ],
  },
  "Video Streaming": {
    type: "Video Streaming",
    description:
      "High-bandwidth media platform with custom transcoding needs and prime-time evening load.",
    defaultUsers: 2200,
    defaultStorageGb: 1800,
    defaultDataOutGb: 2400,
    defaultOsControlRequired: true,
    defaultCampusDataRequired: false,
    trafficCurve: [
      85, 50, 30, 20, 18, 25, 40, 70, 95, 120, 135, 150, 160, 155, 170, 195,
      240, 310, 420, 520, 560, 490, 320, 175,
    ],
  },
  "Campus Portal": {
    type: "Campus Portal",
    description:
      "Student notices, club events, and shared institutional services across departments.",
    defaultUsers: 600,
    defaultStorageGb: 100,
    defaultDataOutGb: 120,
    defaultOsControlRequired: false,
    defaultCampusDataRequired: false,
    trafficCurve: [
      10, 6, 5, 5, 7, 15, 35, 75, 130, 175, 190, 165, 145, 155, 170, 150, 115,
      85, 65, 55, 45, 30, 20, 14,
    ],
  },
  "Custom Workload": {
    type: "Custom Workload",
    description:
      "Start from a balanced baseline and customize every hourly request rate.",
    defaultUsers: 400,
    defaultStorageGb: 100,
    defaultDataOutGb: 150,
    defaultOsControlRequired: false,
    defaultCampusDataRequired: false,
    trafficCurve: [
      40, 35, 30, 25, 30, 45, 70, 100, 130, 150, 160, 155, 150, 145, 155, 165,
      175, 180, 170, 150, 120, 90, 65, 50,
    ],
  },
};

export const INPUT_LIMITS = {
  MIN_USERS: 1,
  MAX_USERS: 1_000_000,
  MIN_STORAGE_GB: 0,
  MAX_STORAGE_GB: 1_000_000,
  MIN_DATA_OUT_GB: 0,
  MAX_DATA_OUT_GB: 1_000_000,
  MIN_TRAFFIC_RPS: 0,
  MAX_TRAFFIC_RPS: 100_000,
  TRAFFIC_HOURS: 24,
} as const;
