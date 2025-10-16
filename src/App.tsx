import React, { useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import './App.css';
import Dashboard from './components/Dashboard';
import DataConnection from './components/DataConnection';

type TabType = 'dashboard' | 'connection';

function App() {
  const dashboardRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');

  const handlePrint = useReactToPrint({
    contentRef: dashboardRef,
    documentTitle: 'Qcells-New-Homes-Dashboard',
    pageStyle: `
      @page {
        size: letter;
        margin: 0;
      }
      @media print {
        body {
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }
      }
    `,
  });

  return (
    <div className="App">
      <header className="app-header">
        <div className="header-content">
          <div className="header-left">
            <img 
              src="/logos/new homes logo (1).jpeg" 
              alt="Qcells New Homes" 
              className="header-logo"
            />
            <h1 className="header-title">Qcells New Homes Dashboard</h1>
          </div>
          <div className="header-right">
            {activeTab === 'dashboard' && (
              <button className="btn-primary" onClick={handlePrint}>
                Download PDF
              </button>
            )}
          </div>
        </div>
      </header>
      
      <nav className="app-tabs">
        <button
          className={`tab-button ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          Dashboard
        </button>
        <button
          className={`tab-button ${activeTab === 'connection' ? 'active' : ''}`}
          onClick={() => setActiveTab('connection')}
        >
          Data Connection
        </button>
      </nav>

      <main className="app-main">
        {activeTab === 'dashboard' ? (
          <Dashboard ref={dashboardRef} />
        ) : (
          <DataConnection />
        )}
      </main>
    </div>
  );
}

export default App;
