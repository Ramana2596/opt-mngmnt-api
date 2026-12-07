// getBatchMstQuery.js
// Purpose: Fetch the batch master info.
// Std API Format; - dbconfig at App Level, check parameter & its data type, response

const express = require('express');
const sql = require('mssql');
const router = express.Router();

// route: Method: GET | response: recordset / array
router.get('/getBatchMstQuery', async (req, res) => {
    try {
        const { gameId, gameBatch, cmdLine } = req.query || {};

        // Mandatory parameters
        if (!gameId || !cmdLine) {
            return res.status(400).send('Missing Parameter');
        }

        // Validate optional gameBatch
        if (gameBatch != null && gameBatch !== '' &&
            !Number.isInteger(Number(gameBatch))) {
            return res.status(400).send('Invalid Parameter');
        }

        // SP Parameters
        const request = new sql.Request();
        request.input('Game_Id', sql.NVarChar(20), gameId);
        request.input('Game_Batch', sql.Int, Number(gameBatch) || null);
        request.input('CMD_Line', sql.NVarChar(50), cmdLine);

        // Execute the stored procedure and get the result
        const result = await request.execute('UI_Batch_Mst_Query');
        return res.json(result.recordset || []);

    } catch (err) {
        console.error('getBatchMstQuery failed:', err);
        return res.status(500).send('Internal Server Error');
    }
});

module.exports = router;
