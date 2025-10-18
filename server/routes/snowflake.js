const express = require('express');
const router = express.Router();
const { snowflakeConfig, executeQuery } = require('../config/snowflake');

// Test Snowflake connection endpoint
router.post('/test', async (req, res) => {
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
router.get('/connection', (req, res) => {
  res.json({
    account: snowflakeConfig.account,
    database: snowflakeConfig.database,
    schema: snowflakeConfig.schema,
    warehouse: snowflakeConfig.warehouse,
    role: snowflakeConfig.role,
    user: snowflakeConfig.username
  });
});

module.exports = router;
