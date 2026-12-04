// getKeyResultPlInfo.js
// Purpose: Fetch Key Result Indicators from P&L data
// Std API Format - GET, Type A (plain array)

const express = require('express');
const sql = require('mssql');
const router = express.Router();

// Route: Handle GET request for P&L Key Result Info
router.get('/getKeyResultPlInfo', async (req, res) => {
  try {
    // Extract parameters from query string
    const { gameId, gameBatch, gameTeam, productionMonth } = req.query;

    // Validate mandatory parameters
    if (!gameId || !gameBatch || !gameTeam) {
      return res.status(400).send('Missing Parameter');
    }

    // Validate parameter datatype
    if (!Number.isInteger(Number(gameBatch))) {
      return res.status(400).send('Invalid Parameter');
    }

    // Validate production month when provided
    if (productionMonth && isNaN(Date.parse(productionMonth))) {
      return res.status(400).send('Invalid Parameter');
    }

    // Create request
    const request = new sql.Request();

    // Map Parameters and datatypes SP Vs frontend
    request.input('Game_Id', sql.NVarChar(20), gameId);
    request.input('Game_Batch', sql.Int, Number(gameBatch));
    request.input('Game_Team', sql.NVarChar(10), gameTeam);
    request.input('Production_Month', sql.Date, productionMonth ? new Date(productionMonth) : null);

    // Execute stored procedure
    const result = await request.execute('UI_Key_Result_Pl_Info');

    // Return rows only (Type A)
    return res.json(result.recordset || []);

  } catch (err) {
    // Log detailed error for troubleshooting
    console.error('getKeyResultPlInfo failed:', err);

    // Send generic error to user
    return res.status(500).send('Internal Server Error');
  }
});

module.exports = router;
