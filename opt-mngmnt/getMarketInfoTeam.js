/**
 * API Name: getMarketInfoTeam
 * Method: GET
 * Type: A (Plain Array)
 * Purpose: Fetch Market Input published to a Team.
 */

const express = require('express');
const sql = require('mssql');
const router = express.Router();

// Fetch Market Input published to a Team.
router.get('/getMarketInfoTeam', async (req, res) => {
    try {
        // Extract parameters from query string.
        const { gameId, gameBatch, gameTeam, productionMonth } = req.query || {};

        // Validate mandatory parameters.
        if (!gameId || !gameBatch || !gameTeam) {
            return res.status(400).send('Missing Parameter');
        }

        // Validate numeric parameter.
        if (!Number.isInteger(Number(gameBatch))) {
            return res.status(400).send('Invalid Parameter');
        }

        // Create SQL request.
        const request = new sql.Request();

        // Map parameters to Stored Procedure datatypes.
        request.input('Game_Id', sql.NVarChar(20), gameId);
        request.input('Game_Batch', sql.Int, Number(gameBatch));
        request.input('Game_Team', sql.NVarChar(20), gameTeam);
        request.input(
            'Production_Month',
            sql.Date,
            productionMonth ? productionMonth.split('T')[0] : null
        );

        // Execute Stored Procedure.
        const result = await request.execute('UI_Market_Info_Team');

        // Type A: Return plain array.
        return res.json(result.recordset || []);

    } catch (err) {
        // Detailed error for server-side troubleshooting.
        console.error('getMarketInfoTeam failed:', err);

        // Generic error for the user.
        return res.status(500).send('Internal Server Error');
    }
});

module.exports = router;