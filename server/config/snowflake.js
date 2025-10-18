const snowflake = require('snowflake-sdk');
require('dotenv').config();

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

module.exports = {
  snowflakeConfig,
  executeQuery
};
