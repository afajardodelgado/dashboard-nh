import React, { forwardRef } from 'react';
import './Dashboard.css';

interface DashboardProps {}

const Dashboard = forwardRef<HTMLDivElement, DashboardProps>((props, ref) => {
  return (
    <div ref={ref} className="dashboard-container">
      <div className="dashboard-grid">
        {/* Dashboard Header */}
        <div className="dashboard-header">
          <h2 className="dashboard-title">Live Metrics Dashboard</h2>
          <p className="dashboard-subtitle">Real-time data from Snowflake</p>
        </div>

        {/* Metrics Grid - Ready for incremental additions */}
        <div className="metrics-grid">
          <div className="metric-placeholder">
            <p className="placeholder-text">Ready to add metrics</p>
            <p className="placeholder-hint">Metrics will be added incrementally</p>
          </div>
        </div>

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
