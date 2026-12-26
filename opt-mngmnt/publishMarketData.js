
/*
 * API Name : publishMarketData.js
 * Purpose  : Publish Market Data for a specific batch using [UI_Publish_Market_Data]
 * Input    : gameId, gameBatch, cmdLine
 * Output   : @SucValue, @Out_Message and result data
 */

const express = require('express');
const sql = require('mssql');
const router = express.Router();

router.post('/publishMarketData', async (req, res) => {

  // Validate required parameters
  const { gameId, gameBatch, cmdLine } = req.body;

  if (!gameId || gameBatch == null || gameBatch === '' || !cmdLine) {
    return res.status(400).json({
      success: false,
      sucValue: 1,
      message: 'Missing required parameters',
      data: null
    });
  }

  if (!Number.isInteger(Number(gameBatch))) {
    return res.status(400).json({
      success: false,
      sucValue: 1,
      message: 'Invalid Game Batch',
      data: null
    });
  }

  try {
    // Create SQL request
    const request = new sql.Request();

    // Define SP input parameters
    request.input('Game_Id', sql.NVarChar(20), gameId);
    request.input('Game_Batch', sql.Int, Number(gameBatch));
    request.input('CMD_Line', sql.NVarChar(50), cmdLine);

    // Define SP output parameters
    request.output('SucValue', sql.Int);
    request.output('Out_Message', sql.NVarChar(200));

    // Execute Stored Procedure
    const result = await request.execute('UI_Publish_Market_Data');

    // Extract SP output values
    const sucValue = result.output?.SucValue ?? -1;
    const message = result.output?.Out_Message || 'No message returned.';
    const data = result.recordsets?.[0] || [];

    // Standard response
    return res.json({
      success: sucValue === 0,
      sucValue,
      message,
      data
    });

  } catch (err) {
    console.error('SQL Error:', err);

    // Standard error response
    return res.status(500).json({
      success: false,
      sucValue: -1,
      message: 'Database error',
      data: null
    });
  }
});

module.exports = router;
