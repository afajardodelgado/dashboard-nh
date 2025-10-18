# API Routes Structure

## Overview
All API endpoints have been organized into a modular folder structure for better maintainability and scalability.

---

## Folder Structure

```
server/
├── config/
│   └── snowflake.js          # Snowflake configuration and query executor
├── routes/
│   ├── health.js             # Health check endpoints
│   ├── snowflake.js          # Snowflake testing and connection endpoints
│   └── dashboard.js          # Dashboard metrics endpoints
├── server.js                 # Main application entry point
├── .env                      # Environment variables
└── package.json              # Dependencies
```

---

## Routes Overview

### 1. Health Routes (`/api/health`)
**File:** `routes/health.js`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server health check |

**Example:**
```bash
curl http://localhost:3001/api/health
```

---

### 2. Snowflake Routes (`/api/snowflake`)
**File:** `routes/snowflake.js`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/snowflake/test` | Execute a test query against Snowflake |
| GET | `/api/snowflake/connection` | Get current Snowflake connection info (no credentials) |

**Example - Test Query:**
```bash
curl -X POST http://localhost:3001/api/snowflake/test \
  -H "Content-Type: application/json" \
  -d '{"query": "SELECT * FROM table LIMIT 10"}'
```

**Example - Connection Info:**
```bash
curl http://localhost:3001/api/snowflake/connection
```

---

### 3. Dashboard Routes (`/api/dashboard`)
**File:** `routes/dashboard.js`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/community-stage-counts` | Get community counts grouped by sales stage |
| GET | `/api/dashboard/metrics` | Get all dashboard metrics combined |

**Example - Community Stage Counts:**
```bash
curl http://localhost:3001/api/dashboard/community-stage-counts
```

**Example - All Metrics:**
```bash
curl http://localhost:3001/api/dashboard/metrics
```

---

## Configuration (`config/snowflake.js`)

Centralized Snowflake configuration and helper functions.

### Exports:
- **`snowflakeConfig`** - Connection configuration object
- **`executeQuery(queryString)`** - Promise-based query executor

### Usage in Routes:
```javascript
const { snowflakeConfig, executeQuery } = require('../config/snowflake');

// Execute a query
const results = await executeQuery('SELECT * FROM table');
```

---

## Adding New Routes

### 1. Create a new route file in `routes/` folder:

```javascript
// routes/newfeature.js
const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/snowflake');

router.get('/endpoint', async (req, res) => {
  try {
    const results = await executeQuery('YOUR QUERY');
    res.json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
```

### 2. Register the route in `server.js`:

```javascript
const newFeatureRoutes = require('./routes/newfeature');
app.use('/api/newfeature', newFeatureRoutes);
```

---

## Benefits of This Structure

✅ **Modularity** - Each route file handles a specific domain  
✅ **Maintainability** - Easy to find and update endpoints  
✅ **Scalability** - Simple to add new routes without cluttering server.js  
✅ **Reusability** - Shared config and utilities in dedicated files  
✅ **Testability** - Routes can be tested independently  

---

**Last Updated:** October 17, 2025
