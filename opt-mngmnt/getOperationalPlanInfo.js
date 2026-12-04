
/**
 * API Name: getOperationalPlanInfo
 * Method: GET
 * Type: A (Plain Array)
 * Purpose: Fetch Operational Plan Information.
 */

const express = require('express');
const sql = require('mssql');
const router = express.Router();

// Fetch Operational Plan Information.
router.get('/getOperationalPlanInfo', async (req, res) => {
    try {
        // Extract parameters from query string.
        const {
            gameId,
            gameBatch,
            gameTeam,
            productionMonth,
            cmdLine
        } = req.query || {};

        // Validate mandatory parameters.
        if (!gameId || !gameBatch || !gameTeam || !cmdLine) {
            return res.status(400).send('Missing Parameter');
        }

        // Validate numeric parameter.
        if (!Number.isInteger(Number(gameBatch))) {
            return res.status(400).send('Invalid Parameter');
        }

        // Validate optional production month.
        const month = productionMonth
            ? productionMonth.split('T')[0]
            : null;

        if (month && Number.isNaN(Date.parse(month))) {
            return res.status(400).send('Invalid Parameter');
        }

        // Create SQL request.
        const request = new sql.Request();

        // Map parameters to Stored Procedure datatypes.
        request.input('Game_Id', sql.NVarChar(20), gameId);
        request.input('Game_Batch', sql.Int, Number(gameBatch));
        request.input('Game_Team', sql.NVarChar(10), gameTeam);
        request.input('Production_Month', sql.Date, month);
        request.input('CMD_Line', sql.NVarChar(100), cmdLine);

        // Execute Stored Procedure & Return plain array.
        const result = await request.execute('UI_Ops_Business_Plan_Info');
        return res.json(result.recordset || []);

    } catch (err) {
        // Detailed error for server-side troubleshooting.
        console.error('getOperationalPlanInfo failed:', err);

        // Generic error for the user.
        return res.status(500).send('Internal Server Error');
    }
});

module.exports = router;
