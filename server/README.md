# Qcells New Homes Dashboard Backend Server

Node.js/Express backend API with Snowflake integration.

## Setup

1. **Install dependencies:**
   ```bash
   cd server
   npm install
   ```

2. **Configure environment variables:**
   - The `.env` file is already configured with your Snowflake credentials
   - Never commit `.env` to version control

3. **Start the server:**
   ```bash
   npm start
   ```
   
   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

## Project Structure

```
server/
├── config/
│   └── snowflake.js          # Snowflake configuration and query executor
├── routes/
│   ├── health.js             # Health check endpoints
│   ├── snowflake.js          # Snowflake testing endpoints
│   └── dashboard.js          # Dashboard metrics endpoints
├── server.js                 # Main application entry point
├── .env                      # Environment variables
└── package.json              # Dependencies
```

**📖 For detailed routes documentation, see [ROUTES_STRUCTURE.md](./ROUTES_STRUCTURE.md)**

## API Endpoints

### Health Check
```
GET /api/health
```
Returns server status.

### Test Snowflake Connection
```
POST /api/snowflake/test
Content-Type: application/json

{
  "query": "SELECT CURRENT_VERSION();"
}
```
Executes a custom SQL query and returns results.

### Get Connection Info
```
GET /api/snowflake/connection
```
Returns Snowflake connection configuration (without password).

### Dashboard Metrics

#### Community Stage Counts
```
GET /api/dashboard/community-stage-counts
```
Returns community counts grouped by sales stage/phase.

#### All Metrics Combined
```
GET /api/dashboard/metrics
```
Returns all dashboard metrics in a single response.

## Configuration

The server connects to Snowflake with these settings (from `.env`):

- **Account**: UXDXUVR-OHB45957
- **Database**: FIVETRAN_DATABASE_TEST
- **Schema**: SALESFORCE_TEST
- **Warehouse**: FIVETRAN_WAREHOUSE
- **Role**: ACCOUNTADMIN

## Testing

Use the "Data Connection" tab in the React app to test the connection with sample queries:

- Connection info query
- Table count query
- Show tables query
- Or write your own custom SQL

## Port

Server runs on port **3001** by default (configured in `.env`).
