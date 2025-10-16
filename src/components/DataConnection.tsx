import React, { useState, useEffect } from 'react';
import './DataConnection.css';

interface ConnectionInfo {
  account: string;
  database: string;
  schema: string;
  warehouse: string;
  role: string;
  user: string;
}

interface QueryResult {
  success: boolean;
  rowCount?: number;
  executionTime?: string;
  data?: any[];
  error?: string;
  connection?: ConnectionInfo;
}

const DataConnection: React.FC = () => {
  const [connectionInfo, setConnectionInfo] = useState<ConnectionInfo | null>(null);
  const [query, setQuery] = useState('SELECT CURRENT_VERSION() AS VERSION, CURRENT_USER() AS USER, CURRENT_ROLE() AS ROLE, CURRENT_DATABASE() AS DATABASE, CURRENT_SCHEMA() AS SCHEMA;');
  const [result, setResult] = useState<QueryResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'unknown' | 'connected' | 'error'>('unknown');

  useEffect(() => {
    // Fetch connection info on mount
    fetchConnectionInfo();
  }, []);

  const fetchConnectionInfo = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/snowflake/connection');
      const data = await response.json();
      setConnectionInfo(data);
    } catch (error) {
      console.error('Failed to fetch connection info:', error);
    }
  };

  const executeQuery = async () => {
    if (!query.trim()) {
      alert('Please enter a query');
      return;
    }

    setLoading(true);
    setResult(null);
    setConnectionStatus('unknown');

    try {
      const response = await fetch('http://localhost:3001/api/snowflake/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query }),
      });

      const data = await response.json();
      setResult(data);
      setConnectionStatus(data.success ? 'connected' : 'error');
    } catch (error: any) {
      setResult({
        success: false,
        error: error.message || 'Failed to connect to backend server. Make sure the server is running on port 3001.',
      });
      setConnectionStatus('error');
    } finally {
      setLoading(false);
    }
  };

  const loadSampleQuery = (sampleQuery: string) => {
    setQuery(sampleQuery);
  };

  return (
    <div className="data-connection">
      <div className="connection-header">
        <h2 className="connection-title">Data Connection</h2>
        <div className="connection-status">
          <span className={`status-indicator status-${connectionStatus}`}></span>
          <span className="status-text">
            {connectionStatus === 'connected' && 'Connected'}
            {connectionStatus === 'error' && 'Connection Failed'}
            {connectionStatus === 'unknown' && 'Not Tested'}
          </span>
        </div>
      </div>

      {connectionInfo && (
        <div className="connection-info">
          <h3 className="info-title">Snowflake Configuration</h3>
          <div className="info-grid">
            <div className="info-item">
              <span className="info-label">Account:</span>
              <span className="info-value">{connectionInfo.account}</span>
            </div>
            <div className="info-item">
              <span className="info-label">User:</span>
              <span className="info-value">{connectionInfo.user}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Database:</span>
              <span className="info-value">{connectionInfo.database}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Schema:</span>
              <span className="info-value">{connectionInfo.schema}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Warehouse:</span>
              <span className="info-value">{connectionInfo.warehouse}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Role:</span>
              <span className="info-value">{connectionInfo.role}</span>
            </div>
          </div>
        </div>
      )}

      <div className="query-section">
        <div className="query-header">
          <h3 className="query-title">Test Query</h3>
          <div className="sample-queries">
            <button
              className="btn-sample"
              onClick={() => loadSampleQuery('SELECT CURRENT_VERSION() AS VERSION, CURRENT_USER() AS USER, CURRENT_ROLE() AS ROLE;')}
            >
              Connection Info
            </button>
            <button
              className="btn-sample"
              onClick={() => loadSampleQuery('SELECT COUNT(*) AS TABLE_COUNT FROM INFORMATION_SCHEMA.TABLES;')}
            >
              Table Count
            </button>
            <button
              className="btn-sample"
              onClick={() => loadSampleQuery('SHOW TABLES;')}
            >
              Show Tables
            </button>
          </div>
        </div>
        
        <textarea
          className="query-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter your SQL query here..."
          rows={8}
        />
        
        <button
          className="btn-execute"
          onClick={executeQuery}
          disabled={loading}
        >
          {loading ? 'Executing...' : 'Execute Query'}
        </button>
      </div>

      {result && (
        <div className={`result-section ${result.success ? 'success' : 'error'}`}>
          <div className="result-header">
            <h3 className="result-title">
              {result.success ? '✓ Query Results' : '✗ Error'}
            </h3>
            {result.success && result.executionTime && (
              <span className="execution-time">
                Executed in {result.executionTime} • {result.rowCount} row(s)
              </span>
            )}
          </div>

          {result.success ? (
            <div className="result-data">
              {result.data && result.data.length > 0 ? (
                <div className="table-container">
                  <table className="result-table">
                    <thead>
                      <tr>
                        {Object.keys(result.data[0]).map((key) => (
                          <th key={key}>{key}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.data.map((row, idx) => (
                        <tr key={idx}>
                          {Object.values(row).map((value: any, cellIdx) => (
                            <td key={cellIdx}>
                              {value !== null && value !== undefined 
                                ? String(value) 
                                : <span className="null-value">NULL</span>
                              }
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="no-results">Query executed successfully but returned no data.</p>
              )}
            </div>
          ) : (
            <div className="error-message">
              <pre>{result.error}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DataConnection;
