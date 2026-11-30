
// getBalanceSheetInfo.js
// Purpose: Fetch Balance Sheet information (read-only)
// Std API format - dbconfig at App Level, check parameter & its data type, response

const express = require('express');
const sql = require('mssql');
const router = express.Router();

// API Name : getBalanceSheetInfo   Method : GET   Type : B (envelope on HTTP 200)
router.get('/getBalanceSheetInfo', async (req, res) => {
  try {
    // Extract parameters
    const { gameId, gameBatch, gameTeam, productionMonth } = req.query || {};

    // Mandatory parameters
    if (!gameId || !gameBatch || !gameTeam) {
      return res.status(400).send('Missing Parameter');
    }

    // Datatype validation
    if (!Number.isInteger(Number(gameBatch))) {
      return res.status(400).send('Invalid Parameter');
    }

    // Validate optional production month
    const monthStr = productionMonth
      ? String(productionMonth).split('T')[0]
      : null;

    if (monthStr && !/^\d{4}-\d{2}-\d{2}$/.test(monthStr)) {
      return res.status(400).send('Invalid Parameter');
    }

    // Map frontend parameters to SP parameters
    const request = new sql.Request();
    request.input('Game_Id', sql.NVarChar(20), gameId);
    request.input('Game_Batch', sql.Int, Number(gameBatch));
    request.input('Game_Team', sql.NVarChar(10), gameTeam);
    request.input('Production_Month', sql.Date, monthStr);

    // SP output parameters
    request.output('SucValue', sql.Int);
    request.output('Out_Message', sql.NVarChar(200));

    // Execute stored procedure
    const result = await request.execute('UI_Balance_Sheet_Dynamic');

    // Extract SP return values
    const sucValue = result.output?.SucValue ?? -1;
    const message = result.output?.Out_Message ?? '';
    const data = result.recordset || [];

    // Response - order: success, sucValue, message, data
    return res.json({ success: sucValue === 0, sucValue, message, data });

  } catch (err) {
    // Detailed log for troubleshooting; generic message for the user
    console.error('getBalanceSheetInfo failed:', {
      number: err.number,
      message: err.message,
      procName: err.procName,
      lineNumber: err.lineNumber,
    });

    return res.status(500).send('Internal Server Error');
  }
});

module.exports = router;
