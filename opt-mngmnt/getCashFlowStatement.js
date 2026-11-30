// getCashFlowStatement.js
// Purpose: Fetch Cash Flow Statement up to a period (read-only)
// Std API format - dbconfig at App Level, check parameter & its data type, response

const express = require('express');
const sql = require('mssql');
const router = express.Router();

// API Name : getCashFlowStatement   Method : GET   Type : B (envelope on HTTP 200)
router.get('/getCashFlowStatement', async (req, res) => {
  try {
    const { gameId, gameBatch, gameTeam, productionMonth } = req.query || {};

    // Mandatory parameters
    if (!gameId || !gameBatch || !gameTeam) {
      return res.status(400).send('Missing Parameter');
    }

    // Datatype
    if (!Number.isInteger(Number(gameBatch))) {
      return res.status(400).send('Invalid Parameter');
    }

    // Optional end date: UI sends YYYY-MM-DD (or ISO string); keep the date part
    const monthStr = productionMonth ? String(productionMonth).split('T')[0] : null;
    if (monthStr && !/^\d{4}-\d{2}-\d{2}$/.test(monthStr)) {
      return res.status(400).send('Invalid Parameter');
    }

    const request = new sql.Request();
    request.input('Game_Id', sql.NVarChar(20), gameId);
    request.input('Game_Batch', sql.Int, Number(gameBatch));
    request.input('Game_Team', sql.NVarChar(10), gameTeam);
    request.input('Production_Month', sql.Date, monthStr);
    request.output('SucValue', sql.Int);
    request.output('Out_Message', sql.NVarChar(200));

    const result = await request.execute('UI_CF_Statement_Dynamic');

    // Missing status is treated as failure (-1)
    const sucValue = result.output?.SucValue ?? -1;
    const message  = result.output?.Out_Message ?? '';
    const data     = result.recordset || [];

    // Response - order: success, sucValue, message, data
    return res.json({ success: sucValue === 0, sucValue, message, data });

  } catch (err) {
    // Detailed log for troubleshooting; generic message for the user
    console.error('getCashFlowStatement failed:', {
      number: err.number,
      message: err.message,
      procName: err.procName,
      lineNumber: err.lineNumber,
    });
    return res.status(500).send('Internal Server Error');
  }
});

module.exports = router;