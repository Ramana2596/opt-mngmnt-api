// getCashFlowStatement.js
// Purpose: Fetch Cash Flow Statement up to a period (read-only)
// Std API Format - Parameter & datatype check, SP status passthrough, response

const express = require('express');
const sql = require('mssql');
const router = express.Router();

// Route: GET 
router.get('/getCashFlowStatement', async (req, res) => {
  try {
    const { gameId, gameBatch, gameTeam, productionMonth } = req.query;

    // Validate mandatory parameters
    if (!gameId || !gameBatch || !gameTeam) {
      return res.status(400).send('Missing Parameter');
    }

    // Validate parameter types
    if (!Number.isInteger(Number(gameBatch))) {
      return res.status(400).send('Invalid Parameter');
    }

    // Optional end date (UI sends YYYY-MM-DD; ISO string trimmed to the date part)
    const monthStr = productionMonth ? String(productionMonth).split('T')[0] : null;

    const request = new sql.Request();

    request.input('Game_Id', sql.NVarChar(20), gameId);
    request.input('Game_Batch', sql.Int, Number(gameBatch));
    request.input('Game_Team', sql.NVarChar(10), gameTeam);
    request.input('Production_Month', sql.Date, monthStr);

    request.output('SucValue', sql.Int);
    request.output('Out_Message', sql.NVarChar(200));

    const result = await request.execute('UI_CF_Statement_Dynamic');

    // Extract SP results:  SucValue: 0 , 1 , -1 and missing sucValue  = -1
    const SucValue = result.output?.SucValue ?? -1;
    const Out_Message = result.output?.Out_Message ?? '';
    const data = result.recordset || [];

    // HTTP 200: SP finished; front-end decides from SucValue
    res.json({ data, SucValue, Out_Message });
  } catch (err) {
    // Generic for users and Tech errors for Log purpose
    console.error('getCashFlowStatement failed:', {
      number: err.number,
      message: err.message,
      procName: err.procName,
      lineNumber: err.lineNumber,
    });
    res.status(500).send('Internal Server Error');
  }
});

module.exports = router;