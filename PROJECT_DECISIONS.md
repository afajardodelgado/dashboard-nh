# Project Decisions Log

## Project Overview
**Goal**: Create a single-page dashboard UI that is easily downloadable as PDF, with metrics added incrementally.

---

## Technical Stack Decisions

### Frontend
- **Framework**: React with TypeScript
- **Project Setup**: Created with `create-react-app` and TypeScript template
- **PDF Generation**: `react-to-print` library
- **PDF Format**: US Letter (8.5" × 11")

### Backend
- **Data Source**: Snowflake connector
- **Note**: `@snowflake/snowpark-js` package does not exist in npm registry
- **Selected Approach**: Backend API architecture
  - **Rationale**: Direct Snowflake connection from browser is not secure or recommended
  - **Implementation Plan**:
    1. Create Node.js/Express backend with `snowflake-sdk`
    2. Backend handles authentication and SQL queries
    3. React frontend calls REST API endpoints
    4. Environment variables for Snowflake credentials
  - **Current State**: Mock data service created for development
  - **File**: `src/services/snowflakeService.ts`

---

## Design Language

### Qcells Design Language Standards Applied

#### Grid & Layout (Desktop)
- **Min Width**: 1384px
- **Min Height**: 768px
- **Grid System**: 12 columns
- **Content Margin**: 24px
- **Gutter**: 24px
- **Global Navigation Bar**: 60px

#### Typography
- **Font Family**: Pretendard
- **Available Weights**: Bold, Semibold, Medium, Regular, Light, Thin
- **Default Colors**:
  - Light Mode: gray 950 (#0A0A0A)
  - Dark Mode: gray 50 (#FAFAFA)
  - Primary Color: #00C6C1
  - Disabled/Unselected: gray 500 (#8B8B8B)

#### Components to Use
- Buttons (Primary, Secondary, Icon)
- Cards/Modules for metrics display
- Typography scales (Body, Title, Headline, Display)

---

## Dashboard Constraints

### PDF Requirements
- **Maximum Pages**: 1 page
- **Page Size**: US Letter A4
- **Download Method**: Browser-based (react-to-print)
- **Content Strategy**: Compact, single-page layout with key metrics

### Development Approach
- **Incremental**: Add one metric at a time
- **Local Development**: Run on localhost
- **Testing**: Verify PDF output after each metric addition

---

## Implementation Progress

1. ✅ Set up React TypeScript project
2. ✅ Install react-to-print
3. ✅ Resolve Snowflake connector approach (backend API pattern)
4. ✅ Implement dashboard UI shell with Qcells design
5. ✅ Create service layer for data fetching
6. ✅ Add branding (Qcells New Homes + Salesforce logos)
7. ✅ Configure Qcells New Homes favicon
8. ✅ Organize logos in dedicated folder
9. ✅ Create backend API with Snowflake connector
10. ✅ Add Data Connection tab with query testing
11. ✅ Implement tab navigation system
12. 🔄 Install server dependencies and start backend
13. ⏳ Test Snowflake connection
14. ⏳ Create first metric component
15. ⏳ Test PDF generation
16. ⏳ Add subsequent metrics iteratively

## Files Created

### Frontend Components
- `src/components/Dashboard.tsx` - Main dashboard container with grid layout
- `src/components/Dashboard.css` - Qcells design language styles
- `src/components/DataConnection.tsx` - Snowflake connection testing interface
- `src/components/DataConnection.css` - Data connection UI styles

### Services
- `src/services/snowflakeService.ts` - Data fetching service (mock + future API)

### Backend Server
- `server/server.js` - Express API with Snowflake integration
- `server/package.json` - Backend dependencies
- `server/.env` - Snowflake credentials (gitignored)
- `server/README.md` - Server setup and API documentation

### Configuration
- `src/App.tsx` - Tab navigation + PDF export functionality
- `src/App.css` - Global Qcells design tokens, tabs, and styles
- `public/index.html` - Updated with Qcells New Homes favicon and page title
- `.gitignore` - Updated to exclude server/.env and credentials

---

## Branding & Assets

### Logos Directory
All logos are organized in: `public/logos/`

### Logos
- **Qcells New Homes Logo**: `public/logos/new homes logo (1).jpeg`
  - Location: Upper left corner of header (40px height)
  - Displays on screen and in PDF export
  
- **Salesforce Logo**: `public/logos/Salesforce-logo.webp`
  - Location: Lower left corner of dashboard (32px height)
  - Displays on screen and in PDF export
  - Slight opacity (0.8) for subtle branding

### Favicon
- **Browser Tab Icon**: Qcells New Homes logo (`public/logos/new homes logo (1).jpeg`)
- **Page Title**: "Qcells New Homes Dashboard"

---

## Backend API & Snowflake

### Server Architecture
- **Framework**: Node.js + Express
- **Port**: 3001
- **Package**: snowflake-sdk

### Snowflake Connection Details
- **Account**: UXDXUVR-OHB45957
- **User**: ANDRES
- **Database**: FIVETRAN_DATABASE_TEST
- **Schema**: SALESFORCE_TEST
- **Warehouse**: FIVETRAN_WAREHOUSE
- **Role**: ACCOUNTADMIN

### API Endpoints

#### Health Check
```
GET http://localhost:3001/api/health
```

#### Test Connection with Custom Query
```
POST http://localhost:3001/api/snowflake/test
Content-Type: application/json

Body: { "query": "SELECT * FROM ..." }
```

#### Get Connection Info
```
GET http://localhost:3001/api/snowflake/connection
```

#### Dashboard Metrics (Future)
```
GET http://localhost:3001/api/dashboard/metrics
```

### Usage

**Start Backend Server:**
```bash
cd server
npm install
npm start
```

**Start Frontend:**
```bash
npm start
```

Access at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

---

## Open Questions

- [ ] Which specific metrics will be displayed?
- [ ] What are the exact SQL queries for each metric?
- [ ] Should metrics refresh automatically or manually?
- [ ] What data visualizations are needed (charts, tables, KPIs)?

---

**Last Updated**: October 15, 2025

---

## Recent Changes

### October 15, 2025 - 5:07 PM
- **Renamed application**: "Qcells Dashboard" → "Qcells New Homes Dashboard"
  - Updated header title in UI
  - Updated PDF export filename
  - Updated server console output
  - Updated documentation
