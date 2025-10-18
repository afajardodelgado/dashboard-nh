const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/snowflake');

// Community counts per sales stage - First Dashboard Metric
router.get('/community-stage-counts', async (req, res) => {
  try {
    const query = `
      WITH mapped AS (
        SELECT
          CASE
            WHEN UPPER(TRIM(COMMUNITY_SALES_STAGE_C)) IN ('PROSPECTING','RFP ISSUED')
              THEN 'Pre-RFP / Prospecting'
            WHEN UPPER(TRIM(COMMUNITY_SALES_STAGE_C)) IN ('RFP REVIEW','COMMUNITY DESIGN','PROPOSAL PROVIDED')
              THEN 'Proposal Development'
            WHEN UPPER(TRIM(COMMUNITY_SALES_STAGE_C)) IN ('IN-NEGOTIATION','COMMUNITY AWARDED')
              THEN 'Negotiation & Award'
            WHEN UPPER(TRIM(COMMUNITY_SALES_STAGE_C)) IN ('COMMUNITY LOSS')
              THEN 'Closed Lost'
            ELSE 'Won & Under Development'
          END AS PHASE,
          COMMUNITY_SALES_STAGE_C AS STAGE
        FROM FIVETRAN_DATABASE_TEST.SALESFORCE_TEST.COMMUNITY_C
      )
      SELECT
        PHASE,
        LISTAGG(DISTINCT STAGE, ' → ') WITHIN GROUP (ORDER BY STAGE) AS STAGE_PROGRESSION,
        COUNT(*) AS "NUMBER OF COMMUNITIES"
      FROM mapped
      GROUP BY PHASE
      ORDER BY
        DECODE(PHASE,
          'Pre-RFP / Prospecting', 1,
          'Proposal Development', 2,
          'Negotiation & Award', 3,
          'Closed Lost', 4,
          'Won & Under Development', 5)
    `;

    const results = await executeQuery(query);
    
    res.json({
      success: true,
      metric: 'community-stage-counts',
      data: results,
      lastUpdated: new Date().toISOString(),
      rowCount: results.length
    });
  } catch (error) {
    console.error('Error fetching community stage counts:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Dashboard metrics endpoint - All metrics combined
router.get('/metrics', async (req, res) => {
  try {
    // Fetch all dashboard metrics with home counts
    const communityStageCountsQuery = `
      WITH mapped AS (
        SELECT
          CASE
            WHEN UPPER(TRIM(COMMUNITY_SALES_STAGE_C)) IN ('PROSPECTING','RFP ISSUED')
              THEN 'Pre-RFP / Prospecting'
            WHEN UPPER(TRIM(COMMUNITY_SALES_STAGE_C)) IN ('RFP REVIEW','COMMUNITY DESIGN','PROPOSAL PROVIDED')
              THEN 'Proposal Development'
            WHEN UPPER(TRIM(COMMUNITY_SALES_STAGE_C)) IN ('IN-NEGOTIATION','COMMUNITY AWARDED')
              THEN 'Negotiation & Award'
            WHEN UPPER(TRIM(COMMUNITY_SALES_STAGE_C)) IN ('COMMUNITY LOSS')
              THEN 'Closed Lost'
            ELSE 'Won & Under Development'
          END AS PHASE,
          COMMUNITY_SALES_STAGE_C AS STAGE,
          COALESCE(OF_HOMES_C, NUMBER_OF_HOMES_IN_PLAN_TYPES_C, COMMITTED_HOME_COUNT_C, 0) AS HOME_COUNT
        FROM FIVETRAN_DATABASE_TEST.SALESFORCE_TEST.COMMUNITY_C
      ),

      per_phase AS (
        SELECT
          PHASE,
          LISTAGG(DISTINCT STAGE, ' → ') WITHIN GROUP (ORDER BY STAGE) AS STAGE_PROGRESSION,
          COUNT(*) AS "NUMBER OF COMMUNITIES",
          SUM(HOME_COUNT) AS "TOTAL HOMES"
        FROM mapped
        GROUP BY PHASE
      ),

      unioned AS (
        SELECT
          PHASE,
          STAGE_PROGRESSION,
          "NUMBER OF COMMUNITIES",
          "TOTAL HOMES"
        FROM per_phase

        UNION ALL

        SELECT
          'TOTAL' AS PHASE,
          NULL    AS STAGE_PROGRESSION,
          SUM("NUMBER OF COMMUNITIES") AS "NUMBER OF COMMUNITIES",
          SUM("TOTAL HOMES")           AS "TOTAL HOMES"
        FROM per_phase
      )

      SELECT *
      FROM unioned
      ORDER BY
        DECODE(PHASE,
          'Pre-RFP / Prospecting', 1,
          'Proposal Development', 2,
          'Negotiation & Award', 3,
          'Closed Lost', 4,
          'Won & Under Development', 5,
          'TOTAL', 6)
    `;

    const communityStageCounts = await executeQuery(communityStageCountsQuery);
    
    res.json({
      success: true,
      metrics: {
        communityStageCounts: communityStageCounts
      },
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error fetching dashboard metrics:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Trenching per month endpoint (project-based)
router.get('/trenching-per-month', async (req, res) => {
  try {
    const query = `
      SELECT
        TO_CHAR(TO_DATE(ESTIMATED_TRENCH_DATE_C), 'YYYY-MM') AS TRENCH_MONTH,
        COUNT(*) AS PROJECT_COUNT
      FROM FIVETRAN_DATABASE_TEST.SALESFORCE_TEST.NEW_HOME_PROJECT_C
      WHERE ESTIMATED_TRENCH_DATE_C IS NOT NULL
      GROUP BY  TO_CHAR(TO_DATE(ESTIMATED_TRENCH_DATE_C), 'YYYY-MM')
      ORDER BY  TRENCH_MONTH
    `;

    const results = await executeQuery(query);
    
    res.json({
      success: true,
      metric: 'trenching-per-month',
      data: results,
      lastUpdated: new Date().toISOString(),
      rowCount: results.length
    });
  } catch (error) {
    console.error('Error fetching trenching data:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
