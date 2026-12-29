// updateStrategyPlan.js
// Purpose: Update Strategy Plan decisions using UI_Strategy_Plan_Trans

const express = require('express');
const sql = require('mssql');
const router = express.Router();

// Route: Update Strategy Plan decisions
router.post('/updateStrategyPlan', async (req, res) => {
  try {
    // Extract strategy plans
    const strategyPlans = req.body;

    // Validate request
    if (!Array.isArray(strategyPlans) || strategyPlans.length === 0) {
      return res.status(400).json({
        success: false,
        sucValue: 1,
        message: 'Strategy Plan is not received.',
        data: []
      });
    }

    // Validate mandatory parameters
    for (const plan of strategyPlans) {
      if (
        !plan.gameId || !plan.gameBatch || !plan.gameTeam ||
        !plan.strategySetNo || !plan.strategyId ||
        !plan.playerDecision || !plan.decidedBy ||
        !Number.isInteger(Number(plan.gameBatch)) ||
        !Number.isInteger(Number(plan.strategySetNo))
      ) {
        return res.status(400).json({
          success: false,
          sucValue: 1,
          message: 'Invalid or missing Strategy Plan parameters.',
          data: []
        });
      }
    }

    const results = [];

    // Process each Strategy Plan
    for (const plan of strategyPlans) {
      const request = new sql.Request();

      // Map API parameters to SP parameters
      request.input('Game_Id', sql.NVarChar(20), plan.gameId);
      request.input('Game_Batch', sql.Int, Number(plan.gameBatch));
      request.input('Game_Team', sql.NVarChar(10), plan.gameTeam);
      request.input('Strategy_Set_No', sql.SmallInt, Number(plan.strategySetNo));
      request.input('Strategy_Id', sql.NVarChar(10), plan.strategyId);
      request.input('Player_Decision', sql.NVarChar(5), plan.playerDecision);
      request.input('Decided_by', sql.NVarChar(50), plan.decidedBy);

      // Define output parameters
      request.output('SucValue', sql.Int);
      request.output('Out_Message', sql.NVarChar(200));

      // Execute stored procedure
      const result = await request.execute('UI_Strategy_Plan_Trans');

      results.push({
        strategySetNo: plan.strategySetNo,
        strategyId: plan.strategyId,
        sucValue: result.output.SucValue,
        message: result.output.Out_Message
      });
    }

    // Determine overall execution status
    const sucValue = results.some(item => item.sucValue !== 0) ? 1 : 0;

    res.json({
      success: sucValue === 0,
      sucValue,
      message: sucValue === 0
        ? 'Strategy Plans updated successfully.'
        : 'One or more Strategy Plan updates could not be completed.',
      data: results
    });

  } catch (err) {
    // Log technical error
    console.error('Network Error: updateStrategyPlan:', err);

    res.json({
      success: false,
      sucValue: -1,
      message: 'Network error. Please contact administrator.',
      data: []
    });
  }
});

module.exports = router;

/*

const express = require('express');
const sql = require('mssql');
const router = express.Router();

// Update Strategy Plan decisions
router.post('/updateStrategyPlan', async (req, res) => {
  const strategyPlans = req.body;

  try {
    if (!Array.isArray(strategyPlans) || strategyPlans.length === 0) {
      return res.status(400).json({
        SucValue: 1,
        Out_Message: 'Strategy Plan is NOT received ! '
      });
    }

    const results = [];

    for (const plan of strategyPlans) {
      const request = new sql.Request();

      request.input('Game_Id', sql.NVarChar, plan.gameId);
      request.input('Game_Batch', sql.SmallInt, plan.gameBatch);
      request.input('Game_Team', sql.NVarChar, plan.gameTeam);
      request.input('Strategy_Set_No', sql.SmallInt, plan.strategySetNo);
      request.input('Strategy_Id', sql.NVarChar, plan.strategyId);
      request.input('Player_Decision', sql.NVarChar, plan.playerDecision);
      request.input('Decided_by', sql.NVarChar, plan.decidedBy);

      request.output('SucValue', sql.Int);
      request.output('Out_Message', sql.NVarChar(200));

      const result = await request.execute('UI_Strategy_Plan_Trans');

      results.push({
        data: result.recordset || [],
        SucValue: result.output?.SucValue,
        Out_Message: result.output?.Out_Message
      });
    }

    res.json(results);
  } catch (err) {
    console.error('Network Error: updateStrategyPlan:', err);

    res.status(500).json({
      SucValue: -1,
      Out_Message: err.message
    });
  }
});

module.exports = router;
*/