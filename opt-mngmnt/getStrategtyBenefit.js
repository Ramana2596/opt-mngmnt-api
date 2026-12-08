// getStrategyBenefit.js
// Purpose: Fetch Strategy Benefit data
// Std API Format: GET , Response: Envelope , Parameter Check

const express = require('express');
const sql = require('mssql');
const router = express.Router();

// Route: Handle GET request
router.get('/getStrategyBenefit', async (req, res) => {
  try {
    // Extract parameters from query string
    const { gameId } = req.query || {};

    // Validate mandatory parameters
    if (!gameId || !gameId.trim()) {
      return res.status(400).json({
        success: false,
        sucValue: -1,
        message: "Missing Parameter",
      });
    }

    // Create request 
    const request = new sql.Request();

    // Map Parameters and datatypes SP Vs frontend
    request.input('Game_Id', sql.NVarChar(20), gameId.trim());
    request.output('SucValue', sql.Int);
    request.output('Out_Message', sql.NVarChar(200));

    // Execute stored procedure
    const result = await request.execute('UI_Strategy_Benefit');

    // Extract SP return values
    const sucValue = result.output.SucValue ?? -1;
    const message = result?.output?.Out_Message ?? '';
    const data = result.recordset || [];

    // Return response
    res.json({ success: sucValue === 0, sucValue, message, data });

  } catch (err) {
    // DB / system error during SP execution
    console.error('SQL Error:', err);
    res.status(500).json({ success: false, sucValue: -1, message: 'Database error', data: [] });
  }
});

module.exports = router;
