import React, { useEffect, useState, forwardRef } from 'react';
import { fetchDashboardMetrics, fetchTrenchingData, CommunityStageCounts, TrenchingData } from '../services/snowflakeService';
import TrenchingChart from './TrenchingChart';
import './Dashboard.css';

interface DashboardProps {}

const Dashboard = forwardRef<HTMLDivElement, DashboardProps>((props, ref) => {
  const [communityCounts, setCommunityCounts] = useState<CommunityStageCounts[]>([]);
  const [trenchingData, setTrenchingData] = useState<TrenchingData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        setLoading(true);
        
        // Fetch both metrics and trenching data in parallel
        const [metricsResponse, trenchingResponse] = await Promise.all([
          fetchDashboardMetrics(),
          fetchTrenchingData()
        ]);
        
        setCommunityCounts(metricsResponse.metrics.communityStageCounts);
        setTrenchingData(trenchingResponse.data);
        setLastUpdated(new Date(metricsResponse.lastUpdated).toLocaleString());
        setError(null);
      } catch (err) {
        setError('Failed to load metrics. Please check if the backend server is running.');
        console.error('Error fetching metrics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
    
    // Refresh metrics every 30 seconds
    const interval = setInterval(fetchMetrics, 30000);
    return () => clearInterval(interval);
  }, []);

  const getPhaseColor = (phase: string): string => {
    switch (phase) {
      case 'Pre-RFP / Prospecting':
        return '#3498db'; // Blue
      case 'Proposal Development':
        return '#f39c12'; // Orange
      case 'Negotiation & Award':
        return '#2ecc71'; // Green
      case 'Closed Lost':
        return '#e74c3c'; // Red
      case 'Won & Under Development':
        return '#9b59b6'; // Purple
      default:
        return '#95a5a6'; // Gray
    }
  };

  const getTotalCommunities = () => {
    const totalRow = communityCounts.find(item => item.PHASE === 'TOTAL');
    return totalRow ? totalRow['NUMBER OF COMMUNITIES'] : 0;
  };

  const getTotalHomes = () => {
    const totalRow = communityCounts.find(item => item.PHASE === 'TOTAL');
    return totalRow ? totalRow['TOTAL HOMES'] : 0;
  };

  // Filter out TOTAL row from display
  const displayCounts = communityCounts.filter(item => item.PHASE !== 'TOTAL');

  // Define the progression stages matching the 4 main phases
  const progressionStages = [
    { 
      label: 'Pre-RFP / Prospecting',
      stages: ['Prospecting', 'RFP Issued'],
      active: true 
    },
    { 
      label: 'Proposal Development',
      stages: ['RFP Review', 'Community Design', 'Proposal Provided'],
      active: true 
    },
    { 
      label: 'Won & Under Development',
      stages: ['Community Under Development'],
      active: false 
    },
    { 
      label: 'Closed Lost',
      stages: ['Community Loss'],
      active: false 
    }
  ];

  // Sort community counts to match the flow
  const sortedCounts = [...displayCounts].sort((a, b) => {
    const order: { [key: string]: number } = {
      'Pre-RFP / Prospecting': 1,
      'Proposal Development': 2,
      'Won & Under Development': 3,
      'Closed Lost': 4
    };
    return order[a.PHASE] - order[b.PHASE];
  });

  return (
    <div ref={ref} className="dashboard-container">
      <div className="dashboard-grid">
        {/* Dashboard Header */}
        <div className="dashboard-header">
          <h2 className="dashboard-title">Live Metrics Dashboard</h2>
          <p className="dashboard-subtitle">Real-time data from Snowflake</p>
          {lastUpdated && (
            <p className="dashboard-last-updated">Last updated: {lastUpdated}</p>
          )}
        </div>

        {loading ? (
          <div className="metric-placeholder">
            <p className="placeholder-text">Loading metrics...</p>
          </div>
        ) : error ? (
          <div className="metric-placeholder error">
            <p className="placeholder-text">{error}</p>
          </div>
        ) : (
          <>
            {/* Total Communities Bid - Above Progress Bar */}
            <div className="total-communities-header">
              <div className="total-row">
                <h3 className="total-label">Total Communities Bid:</h3>
                <div className="total-value">{getTotalCommunities()} <span className="total-ytd">(YTD)</span></div>
              </div>
              <div className="total-row">
                <h3 className="total-label">Total Homes:</h3>
                <div className="total-value">{getTotalHomes().toLocaleString()}</div>
              </div>
            </div>

            {/* Unified Progress Flow */}
            <div className="unified-flow-container">
              {sortedCounts.map((item, index) => {
                const isClosedLost = item.PHASE === 'Closed Lost';
                const isLastBeforeClosedLost = index === sortedCounts.length - 2 && 
                                                sortedCounts[sortedCounts.length - 1].PHASE === 'Closed Lost';
                
                // Get matching stage info
                const stageInfo = progressionStages.find(s => s.label === item.PHASE);
                
                return (
                  <React.Fragment key={index}>
                    <div className={`unified-stage-item ${isClosedLost ? 'closed-lost-item' : ''}`}>
                      <div className="unified-circle" style={{ borderColor: getPhaseColor(item.PHASE) }}>
                        <span className="unified-number">{item['NUMBER OF COMMUNITIES']}</span>
                      </div>
                      <h3 className="unified-stage-title">{item.PHASE.toUpperCase()}</h3>
                      <div className="unified-stage-substages">
                        {stageInfo?.stages.map((substage, subIndex) => (
                          <span key={subIndex} className="unified-substage">{substage}</span>
                        ))}
                      </div>
                      <div className="home-count-display">
                        <span className="home-count-label">Home Count:</span>
                        <span className="home-count-value">{item['TOTAL HOMES'].toLocaleString()}</span>
                      </div>
                    </div>
                    
                    {/* Only show arrow if not closed lost and not before closed lost */}
                    {!isClosedLost && !isLastBeforeClosedLost && index < sortedCounts.length - 1 && (
                      <div className="unified-arrow">→</div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Trenching Chart */}
            {trenchingData.length > 0 && <TrenchingChart data={trenchingData} />}
          </>
        )}

        {/* Salesforce Logo - Lower Left */}
        <div className="footer-logo">
          <img 
            src="/logos/Salesforce-logo.webp" 
            alt="Salesforce" 
            className="salesforce-logo"
          />
        </div>
      </div>
    </div>
  );
});

Dashboard.displayName = 'Dashboard';

export default Dashboard;
