// getKeyResultBsInfo.js
// Purpose: Fetch Key Result Indicators from Balance Sheet data
// Std API Format - GET, Type A (plain array)

const express = require('express');
const sql = require('mssql');
const router = express.Router();

// Route: Fetch Balance Sheet Key Result Info
router.get('/getKeyResultBsInfo', async (req, res) => {
  try {
    // Extract parameters from query
    const { gameId, gameBatch, gameTeam, productionMonth } = req.query || {};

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

    // Create SQL request
    const request = new sql.Request();

    // Map frontend parameters to stored procedure parameters
    request.input('Game_Id', sql.NVarChar(20), gameId);
    request.input('Game_Batch', sql.Int, Number(gameBatch));
    request.input('Game_Team', sql.NVarChar(10), gameTeam);
    request.input(
      'Production_Month',
      sql.Date,
      productionMonth ? new Date(productionMonth) : null
    );

    // Execute stored procedure
    const result = await request.execute('UI_Key_Result_Bs_Info');

    // Return rows only (Type A)
    return res.json(result.recordset || []);

  } catch (err) {
    // Log detailed error for troubleshooting
    console.error('getKeyResultBsInfo failed:', err);

    // Send generic error to user
    return res.status(500).send('Internal Server Error');
  }
});

module.exports = router;