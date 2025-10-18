/**
 * Snowflake Service
 * Connects to the backend API for Snowflake data
 */

const API_BASE_URL = 'http://localhost:3001';

export interface CommunityStageCounts {
  PHASE: string;
  STAGE_PROGRESSION: string | null;
  'NUMBER OF COMMUNITIES': number;
  'TOTAL HOMES': number;
}

export interface DashboardMetrics {
  communityStageCounts: CommunityStageCounts[];
}

export interface DashboardResponse {
  success: boolean;
  metrics: DashboardMetrics;
  lastUpdated: string;
}

export interface TrenchingData {
  TRENCH_MONTH: string;
  PROJECT_COUNT: number;
}

export interface TrenchingResponse {
  success: boolean;
  metric: string;
  data: TrenchingData[];
  lastUpdated: string;
  rowCount: number;
}

/**
 * Fetch all dashboard metrics from backend
 */
export const fetchDashboardMetrics = async (): Promise<DashboardResponse> => {
  const response = await fetch(`${API_BASE_URL}/api/dashboard/metrics`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch dashboard metrics');
  }
  
  return response.json();
};

/**
 * Fetch community stage counts metric
 */
export const fetchCommunityStageCounts = async () => {
  const response = await fetch(`${API_BASE_URL}/api/dashboard/community-stage-counts`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch community stage counts');
  }
  
  return response.json();
};

/**
 * Fetch trenching per month data
 */
export const fetchTrenchingData = async (): Promise<TrenchingResponse> => {
  const response = await fetch(`${API_BASE_URL}/api/dashboard/trenching-per-month`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch trenching data');
  }
  
  return response.json();
};

/**
 * Test Snowflake connection
 */
export const testSnowflakeConnection = async () => {
  const response = await fetch(`${API_BASE_URL}/api/health`);
  
  if (!response.ok) {
    throw new Error('Failed to connect to backend');
  }
  
  return response.json();
};

export const SnowflakeService = {
  fetchDashboardMetrics,
  fetchCommunityStageCounts,
  fetchTrenchingData,
  testSnowflakeConnection
};
