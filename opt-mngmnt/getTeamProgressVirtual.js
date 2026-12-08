
// getTeamProgressVirtual.js
// Purpose: Fetch Team Progress in Virtual Simulation
// Std API Format: GET, Response: Envelope

const express = require('express');
const sql = require('mssql');
const router = express.Router();

router.get('/getTeamProgressVirtual', async (req, res) => {
    try {
        // Extract query parameters
        const {
            gameId,
            gameBatch,
            gameTeam,
            completedPeriod,
            completedStageNo
        } = req.query || {};

        // Validate mandatory parameters
        if (!gameId || !gameBatch || !gameTeam) {
            return res.status(400).json({
                success: false,
                sucValue: 1,
                message: 'Missing Parameters',
                data: null
            });
        }

        // Create request and map SP parameters
        const request = new sql.Request();

        request.input('Game_Id', sql.NVarChar(20), gameId);
        request.input('Game_Batch', sql.Int, Number(gameBatch));
        request.input('Game_Team', sql.NVarChar(10), gameTeam);
        request.input('Completed_Period', sql.Date, completedPeriod || null);
        request.input('Completed_Stage_No', sql.TinyInt, completedStageNo ? Number(completedStageNo) : null);

        // SP output parameters
        request.output('SucValue', sql.Int);
        request.output('Out_Message', sql.NVarChar(200));

        // Execute stored procedure
        const result = await request.execute('UI_Team_Progress_Virtual');

        // Extract response
        const sucValue = result.output.SucValue ?? -1;
        const message = result.output.Out_Message ?? '';
        const data = result.recordset?.[0] ?? null;

        res.json({ success: sucValue === 0, sucValue, message, data });

    } catch (err) {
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
// getTeamProgressVirtual.js
// Express route for handling team progress in virtual simulation

const express = require('express');
const sql = require('mssql');
//const dbConfig = require('../dbConfig');
const router = express.Router();

// Establish DB connection at app startup (not per request)
//sql.connect(dbConfig).then(() => {

  // API endpoint for fetching/updating team progress
  router.post('/getTeamProgressVirtual', async (req, res) => {
    try {
      // Destructure camelCase keys from frontend payload
      const {
        gameId,
        gameBatch,
        gameTeam,
        completedPeriod,
        completedStageNo
      } = req.body; 

      // Validate Mandatory parameters (NOT NULL)
      if (!gameId || !gameBatch || !gameTeam) {
        return res.status(400).json({
          success: false,
          code: -1,
          message: "Missing parameters",
        });
      }

      const request = new sql.Request();
      const safeDate = (val) => (typeof val === "string" ? val.split("T")[0] : null);
      const safeNumber = (val) => (val !== null && val !== undefined ? Number(val) : null);

      // Bind stored procedure input parameters (PascalCase for DB)
      request.input('Game_Id', sql.NVarChar(20), gameId);              
      request.input('Game_Batch', sql.Int, Number(gameBatch));         
      request.input('Game_Team', sql.NVarChar(10), gameTeam);
      request.input('Completed_Period', sql.Date, safeDate(completedPeriod));
      request.input('Completed_Stage_No', sql.TinyInt, safeNumber(completedStageNo));
      
      //request.input('Completed_Period', sql.Date, completedPeriod.split('T')[0]);
      //request.input('Completed_Stage_No', sql.TinyInt, Number(completedStageNo));


      // Define output parameter for SP message
      request.output('Out_Message', sql.NVarChar(200));

      // Execute stored procedure
      const result = await request.execute('UI_Team_Progress_Virtual');

      // Extract return code, message, and data
      const code = result.returnValue ?? 0;
      const message = result.output?.Out_Message || '';
      const data = result.recordset?.[0] || null;

      // Send normal business response
      res.json({ success: code === 0, code, message, data });

    } catch (err) {
      // Handle DB/system errors during SP execution
      console.error('SQL Error:', err);
      res.status(500).json({ success: false, code: -1, message: err.message });
    }
  });
module.exports = router;
*/




