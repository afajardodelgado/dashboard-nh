const express = require('express');
const cors = require('cors');
const snowflake = require('snowflake-sdk');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Snowflake connection configuration
const snowflakeConfig = {
  account: process.env.SNOWFLAKE_ACCOUNT,
  username: process.env.SNOWFLAKE_USER,
  password: process.env.SNOWFLAKE_PASSWORD,
  warehouse: process.env.SNOWFLAKE_WAREHOUSE,
  database: process.env.SNOWFLAKE_DATABASE,
  schema: process.env.SNOWFLAKE_SCHEMA,
  role: process.env.SNOWFLAKE_ROLE
};

// Helper function to execute Snowflake queries
function executeQuery(queryString) {
  return new Promise((resolve, reject) => {
    const connection = snowflake.createConnection(snowflakeConfig);
    
    connection.connect((err, conn) => {
      if (err) {
        console.error('Unable to connect to Snowflake:', err);
        return reject(err);
      }
      
      console.log('Successfully connected to Snowflake');
      console.log(`Executing query: ${queryString.substring(0, 100)}...`);
      
      connection.execute({
        sqlText: queryString,
        complete: (err, stmt, rows) => {
          // Always destroy connection after query
          connection.destroy((destroyErr) => {
            if (destroyErr) {
              console.error('Unable to disconnect:', destroyErr);
            }
          });
          
          if (err) {
            console.error('Failed to execute statement:', err);
            return reject(err);
          }
          
          console.log(`Successfully executed query. Rows returned: ${rows?.length || 0}`);
          resolve(rows);
        }
      });
    });
  });
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Test Snowflake connection endpoint
app.post('/api/snowflake/test', async (req, res) => {
  const { query } = req.body;
  
  if (!query) {
    return res.status(400).json({ 
      error: 'Query is required',
      message: 'Please provide a SQL query in the request body'
    });
  }
  
  try {
    const startTime = Date.now();
    const results = await executeQuery(query);
    const executionTime = Date.now() - startTime;
    
    res.json({
      success: true,
      rowCount: results.length,
      executionTime: `${executionTime}ms`,
      data: results,
      connection: {
        account: snowflakeConfig.account,
        database: snowflakeConfig.database,
        schema: snowflakeConfig.schema,
        warehouse: snowflakeConfig.warehouse
      }
    });
  } catch (error) {
    console.error('Query execution error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      code: error.code,
      sqlState: error.sqlState
    });
  }
});

// Get connection info (without credentials)
app.get('/api/snowflake/connection', (req, res) => {
  res.json({
    account: snowflakeConfig.account,
    database: snowflakeConfig.database,
    schema: snowflakeConfig.schema,
    warehouse: snowflakeConfig.warehouse,
    role: snowflakeConfig.role,
    user: snowflakeConfig.username
  });
});

// Dashboard metrics endpoint (placeholder for future queries)
app.get('/api/dashboard/metrics', async (req, res) => {
  try {
    // Placeholder - will add specific metric queries later
    res.json({
      metrics: [],
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      error: error.message
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Qcells New Homes Dashboard API running on http://localhost:${PORT}`);
  console.log(`📊 Snowflake Account: ${snowflakeConfig.account}`);
  console.log(`💾 Database: ${snowflakeConfig.database}`);
  console.log(`📁 Schema: ${snowflakeConfig.schema}\n`);
});
