const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import routes
const healthRoutes = require('./routes/health');
const snowflakeRoutes = require('./routes/snowflake');
const dashboardRoutes = require('./routes/dashboard');

// Import config
const { snowflakeConfig } = require('./config/snowflake');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Register routes
app.use('/api/health', healthRoutes);
app.use('/api/snowflake', snowflakeRoutes);
app.use('/api/dashboard', dashboardRoutes);


// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Qcells New Homes Dashboard API running on http://localhost:${PORT}`);
  console.log(`📊 Snowflake Account: ${snowflakeConfig.account}`);
  console.log(`💾 Database: ${snowflakeConfig.database}`);
  console.log(`📁 Schema: ${snowflakeConfig.schema}\n`);
});
