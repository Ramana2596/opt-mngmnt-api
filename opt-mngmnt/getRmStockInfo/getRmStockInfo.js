
// getRmStockInfo.js
// Purpose: Fetch Raw Material Clsoing Stock Balance of a Team 
// Std API Format - dbConfig, Parameter & datatype check, response

const express = require('express');
const sql = require('mssql');
const router = express.Router();


// Route: Handle POST request for Balance Sheet Key Result Info
router.get('/getRmStockInfo', async (req, res) => {
  try {
    // Extract parameters from payload
    const { gameId, gameBatch, gameTeam, productionMonth } = req.query || {};

    // Mandatory parameters
    if (!gameId || !gameBatch || !gameTeam) {
      return res.status(400).send('Missing Parameter');
    }

    // Datatype
    if (!Number.isInteger(Number(gameBatch))) {
      return res.status(400).send('Invalid Parameter');
    }
    if (productionMonth && isNaN(Date.parse(productionMonth))) {
      return res.status(400).send('Invalid Parameter');
    }

    // Create request 
    const request = new sql.Request();

    // Map Parameters and datatypes SP Vs frontend
    request.input('Game_Id', sql.NVarChar(20), gameId);
    request.input('Game_Batch', sql.Int, Number(gameBatch));
    request.input('Game_Team', sql.NVarChar(10), gameTeam);
    request.input('Production_Month', sql.Date, productionMonth ? productionMonth.split("T")[0] : null);

    // Execute stored procedure
    const result = await request.execute('UI_RM_Stock_Info');
    return res.json(result.recordset || []);

  } catch (err) {
    // DB / system error during SP execution
    console.error('SQL Error:', err);
    return res.status(500).send('Internal Server Error');
  }
});

module.exports = router;