/**
 * Snowflake Service
 * 
 * NOTE: Direct Snowflake connection from React is not recommended for production.
 * The snowflake-sdk package is designed for Node.js backend use.
 * 
 * RECOMMENDED APPROACH:
 * 1. Create a backend API (Node.js/Express) that uses snowflake-sdk
 * 2. Frontend calls the backend API endpoints
 * 3. Backend handles authentication and queries securely
 * 
 * For now, this service provides mock data structure and interface.
 */

export interface MetricData {
  id: string;
  name: string;
  value: number | string;
  unit?: string;
  timestamp?: Date;
  description?: string;
}

export interface DashboardData {
  metrics: MetricData[];
  lastUpdated: Date;
}

/**
 * Mock data for development
 * Replace with actual API calls to backend
 */
export const fetchDashboardData = async (): Promise<DashboardData> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  return {
    metrics: [
      {
        id: 'metric-1',
        name: 'Total Energy Production',
        value: 0,
        unit: 'kWh',
        timestamp: new Date(),
        description: 'Total energy produced today'
      }
    ],
    lastUpdated: new Date()
  };
};

/**
 * Future: Connect to backend API
 * 
 * Example implementation:
 * 
 * export const fetchDashboardData = async (): Promise<DashboardData> => {
 *   const response = await fetch('/api/dashboard/metrics', {
 *     headers: {
 *       'Authorization': `Bearer ${token}`
 *     }
 *   });
 *   
 *   if (!response.ok) {
 *     throw new Error('Failed to fetch dashboard data');
 *   }
 *   
 *   return response.json();
 * };
 */

export const SnowflakeService = {
  fetchDashboardData
};
