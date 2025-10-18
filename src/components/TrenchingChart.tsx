import React, { useMemo } from 'react';
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { TrenchingData } from '../services/snowflakeService';
import './TrenchingChart.css';

interface TrenchingChartProps {
  data: TrenchingData[];
}

interface ProcessedData {
  TRENCH_MONTH: string;
  PROJECT_COUNT: number;
  MA3: number;
}

const TrenchingChart: React.FC<TrenchingChartProps> = ({ data }) => {
  // Process data: filter from current month forward, fill missing months and calculate 3-month moving average
  const processedData = useMemo<ProcessedData[]>(() => {
    if (!data || data.length === 0) return [];

    // Get current month in YYYY-MM format for comparison
    const now = new Date();
    const currentMonthLabel = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    // Sort data by month
    const sortedData = [...data].sort((a, b) => 
      a.TRENCH_MONTH.localeCompare(b.TRENCH_MONTH)
    );

    // Filter to only include current month and future months (string comparison)
    const futureData = sortedData.filter(d => 
      d.TRENCH_MONTH >= currentMonthLabel
    );

    if (futureData.length === 0) return [];

    // Build full monthly range from current month to last data point
    const startMonthLabel = currentMonthLabel;
    const endMonthLabel = futureData[futureData.length - 1].TRENCH_MONTH;
    
    const fullRange: ProcessedData[] = [];
    const dataMap = new Map(futureData.map(d => [d.TRENCH_MONTH, d.PROJECT_COUNT]));

    // Parse start date from current month label
    const [startYear, startMonth] = startMonthLabel.split('-').map(Number);
    let currentDate = new Date(startYear, startMonth - 1, 1);
    
    // Parse end date from last month label
    const [endYear, endMonth] = endMonthLabel.split('-').map(Number);
    const endDate = new Date(endYear, endMonth - 1, 1);
    
    while (currentDate <= endDate) {
      const monthLabel = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
      const projectCount = dataMap.get(monthLabel) || 0;
      
      fullRange.push({
        TRENCH_MONTH: monthLabel,
        PROJECT_COUNT: projectCount,
        MA3: 0 // Will be calculated below
      });

      // Move to next month
      currentDate.setMonth(currentDate.getMonth() + 1);
    }

    // Calculate 3-month moving average
    for (let i = 0; i < fullRange.length; i++) {
      const window = fullRange.slice(Math.max(0, i - 2), i + 1);
      const sum = window.reduce((acc, item) => acc + item.PROJECT_COUNT, 0);
      fullRange[i].MA3 = Math.round(sum / window.length);
    }

    return fullRange;
  }, [data]);

  // Qcells color palette
  const PRIMARY = "#00C6C1"; // Teal
  const TEXT_DARK = "#0A0A0A"; // Gray 950
  const GRAY_300 = "#E5E5E5"; // Light grid

  const formatYAxis = (value: number) => {
    return value.toLocaleString();
  };

  return (
    <div className="trenching-chart-container">
      <div className="trenching-chart-header">
        <h3 className="trenching-chart-title">Upcoming Trenching per Month — Project Count</h3>
        <p className="trenching-chart-caption">
          Source: Salesforce New_Home_Project_C (Estimated Trench Date). Shows current month forward; missing months shown as 0. 3-mo MA for trend.
        </p>
      </div>
      
      <ResponsiveContainer width="100%" height={400}>
        <ComposedChart
          data={processedData}
          margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
        >
          <CartesianGrid 
            strokeDasharray="0" 
            stroke={GRAY_300} 
            vertical={false}
          />
          <XAxis 
            dataKey="TRENCH_MONTH" 
            angle={-40}
            textAnchor="end"
            height={80}
            tick={{ fill: TEXT_DARK, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis 
            tickFormatter={formatYAxis}
            tick={{ fill: TEXT_DARK, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: 'white',
              border: `1px solid ${GRAY_300}`,
              borderRadius: '4px',
              fontSize: '12px'
            }}
            formatter={(value: number) => value.toLocaleString()}
          />
          <Legend 
            wrapperStyle={{ paddingTop: '20px' }}
            iconType="square"
          />
          <Bar 
            dataKey="PROJECT_COUNT" 
            fill={PRIMARY} 
            name="Monthly Projects"
            radius={[4, 4, 0, 0]}
          />
          <Line 
            type="monotone" 
            dataKey="MA3" 
            stroke={TEXT_DARK} 
            strokeWidth={2}
            name="3-mo Moving Avg"
            dot={{ r: 3, fill: TEXT_DARK }}
            activeDot={{ r: 5 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TrenchingChart;
