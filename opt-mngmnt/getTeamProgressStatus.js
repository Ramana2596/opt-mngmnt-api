
// getTeamProgressStatus.js
// Purpose: Fetch Team Progress Status
// Std API Format: GET, Response: Envelope, Parameter Check

const express = require('express');
const sql = require('mssql');
const router = express.Router();

// Route: Handle GET request
router.get('/getTeamProgressStatus', async (req, res) => {
    try {
        // Extract parameters from query string
        const { gameId, gameBatch, gameTeam } = req.query || {};

console.log('Received Query:', req.query);
console.log('gameId:', gameId);
console.log('gameBatch:', gameBatch);
console.log('gameTeam:', gameTeam);
console.log('batch:', batch);

        // Validate mandatory parameters
        const batch = Number(gameBatch);

        if (
            !gameId?.trim() ||
            !gameBatch?.trim() ||
            !Number.isInteger(batch) ||
            !gameTeam?.trim()
        ) {
            return res.status(400).json({
                success: false,
                sucValue: 1,
                message: 'Missing or Invalid Parameters',
                data: null
            });
        }

        // Create request
        const request = new sql.Request();

        // Map parameters: Frontend to SP
        request.input('Game_Id', sql.NVarChar(20), gameId.trim());
        request.input('Game_Batch', sql.Int, batch);
        request.input('Game_Team', sql.NVarChar(10), gameTeam.trim());

        // SP output parameters
        request.output('SucValue', sql.Int);
        request.output('Out_Message', sql.NVarChar(200));

        // Execute stored procedure
        const result = await request.execute('UI_Team_Progress_Status');

        // Extract SP output values
        const sucValue = result.output.SucValue ?? -1;
        const message = result.output.Out_Message ?? '';
        const data = result.recordset?.[0] ?? null;

        // Return response
        res.json({
            success: sucValue === 0,
            sucValue,
            message,
            data
        });

    } catch (err) {
        // DB / system error
        console.error('SQL Error:', err);
        res.status(500).json({
            success: false,
            sucValue: -1,
            message: 'Database error',
            data: null
        });
    }
});

module.exports = router;


/*
const express = require('express');
const sql = require('mssql');
const dbConfig = require('../dbConfig');

const router = express.Router();

// DB connection at app startup (not per request)
sql.connect(dbConfig).then(() => {

  router.post('/getTeamProgressStatus', async (req, res) => {
    try {
      const { gameId, gameBatch, gameTeam } = req.body;

      if (!gameId || !gameBatch || !gameTeam) {
        return res.status(400).json({
          success: false,
          code: -1,
          message: "Missing Parameters",
        });
      }
      const request = new sql.Request();

      // SP input parameters
      request.input('Game_Id', sql.NVarChar(20), gameId);
      request.input('Game_Batch', sql.Int, Number(gameBatch));
      request.input('Game_Team', sql.NVarChar(10), gameTeam);


      // SP output parameter
      request.output('Out_Message', sql.NVarChar(200));

      // Execute SP
      const result = await request.execute('UI_Team_Progress_Status');

      // Extract return code, message, and data
      const code = result.returnValue ?? 0;
      const message = result.output?.Out_Message || '';
      const data = result.recordset?.[0] || null;

      // Normal business response
      res.json({ success: code === 0, code, message, data });

    } catch (err) {
      // SQL Error SP execution (THROW 50001)
      console.error('SQL Error:', err);
      res.status(500).json({ success: false, code: -1, message: err.message });
    }
  });

}).catch(err => {
  // NW / DB onnection failure at application startup
  console.error('DB Connection Failed:', err);
});

module.exports = router;
*/