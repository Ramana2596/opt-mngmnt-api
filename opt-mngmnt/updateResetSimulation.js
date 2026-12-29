// updateResetSimulation.js
// Purpose: Executes SP: Sim_Clean_Table_Team for simulation database cleanup

const express = require('express');
const sql = require('mssql');
const router = express.Router();

// Route: Reset simulation data
router.post('/updateResetSimulation', async (req, res) => {
  try {
    // Extract parameters
    const { gameId, gameBatch, gameTeam } = req.body;

    // Validate parameters
    if (!gameId || !gameBatch || !gameTeam || !Number.isInteger(Number(gameBatch))) {
      return res.status(400).json({
        success: false,
        sucValue: 1,
        message: 'Invalid or missing parameters',
        data: []
      });
    }

    // Initialize SQL request
    const request = new sql.Request();

    // Map API parameters to SP parameters
    request.input('Game_Id', sql.NVarChar(20), gameId);
    request.input('Game_Batch', sql.Int, Number(gameBatch));
    request.input('Game_Team', sql.NVarChar(10), gameTeam);

    // Define output parameters
    request.output('SucValue', sql.Int);
    request.output('Out_Message', sql.NVarChar(200));

    // Execute stored procedure
    const result = await request.execute('Sim_Clean_Table_Team');

    // Prepare response using SP output
    const sucValue = result.output.SucValue;
    const message = result.output.Out_Message || 'DB Error. Please contact administrator.';

    // Log database error
    if (sucValue === -1) {
      console.error('DB Error: updateResetSimulation', {
        gameId,
        gameBatch,
        gameTeam
      });
    }

    res.json({
      success: sucValue === 0,
      sucValue,
      message,
      data: result.recordset || []
    });

  } catch (err) {
    // Handle unexpected backend or database errors
    console.error('Network Error: updateResetSimulation:', err);

    res.status(500).json({
      success: false,
      sucValue: -1,
      message: 'Network error. Please contact administrator.',
      data: []
    });
  }
});

module.exports = router;