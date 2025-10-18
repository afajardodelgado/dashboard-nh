# Dashboard Metrics Documentation

## Overview
This document tracks all metrics implemented in the Qcells New Homes Dashboard.

---

## Metric 1: Community Counts per Sales Stage

**Endpoint:** `GET /api/dashboard/community-stage-counts`

**Description:** Groups communities by sales phase and counts the number of communities in each phase.

### Sales Phases (in order):
1. **Pre-RFP / Prospecting** - Initial stages
   - Prospecting
   - RFP Issued

2. **Proposal Development** - Active proposal work
   - RFP Review
   - Community Design
   - Proposal Provided

3. **Negotiation & Award** - Final stages before close
   - In-Negotiation
   - Community Awarded

4. **Closed Lost** - Lost opportunities
   - Community Loss

5. **Won & Under Development** - All other stages (default)
   - Community Under Development
   - (Any other stages not in above categories)

### Data Source
- **Database:** `FIVETRAN_DATABASE_TEST`
- **Schema:** `SALESFORCE_TEST`
- **Table:** `COMMUNITY_C`
- **Key Field:** `COMMUNITY_SALES_STAGE_C`

### Response Format
```json
{
  "success": true,
  "metric": "community-stage-counts",
  "data": [
    {
      "PHASE": "Pre-RFP / Prospecting",
      "STAGE_PROGRESSION": "RFP Issued",
      "NUMBER OF COMMUNITIES": 1
    },
    ...
  ],
  "lastUpdated": "2025-10-17T22:18:33.131Z",
  "rowCount": 4
}
```

### Sample Results (as of Oct 17, 2025)
| Phase | Stage Progression | Number of Communities |
|-------|------------------|----------------------|
| Pre-RFP / Prospecting | RFP Issued | 1 |
| Proposal Development | Community Design → Proposal Provided → RFP Review | 25 |
| Closed Lost | Community Loss | 3 |
| Won & Under Development | Community Under Development | 13 |

**Total Communities:** 42

---

## Combined Metrics Endpoint

**Endpoint:** `GET /api/dashboard/metrics`

**Description:** Returns all dashboard metrics in a single response.

### Response Format
```json
{
  "success": true,
  "metrics": {
    "communityStageCounts": [...],
    // Future metrics will be added here
  },
  "lastUpdated": "2025-10-17T22:18:38.946Z"
}
```

---

## Adding New Metrics

When adding new metrics:
1. Add the query to `server.js` as a new endpoint (e.g., `/api/dashboard/metric-name`)
2. Add the query to the combined `/api/dashboard/metrics` endpoint
3. Document the metric in this file
4. Update the frontend to consume the new metric

---

**Last Updated:** October 17, 2025
