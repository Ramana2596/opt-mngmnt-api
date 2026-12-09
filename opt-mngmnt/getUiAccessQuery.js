// File: getUiAccessQuery.js
// Purpose: Fetch UI Access lookup and role mapping data
// Std API Format :  GET, response Envelope, parameter check

const express = require('express');
const sql = require('mssql');
const router = express.Router();

router.get('/getUiAccessQuery', async (req, res) => {
    try {
        const { gameId, rlId, cmdLine } = req.query;

        // Validate parameters
        if (!gameId || !cmdLine ||
            (rlId && !Number.isInteger(Number(rlId)))) {
            return res.status(400).json({
                success: false,
                sucValue: 1,
                message: "Missing or Invalid Parameters",
                data: null
            });
        }

        const request = new sql.Request();

        // SP Inputs 
        request.input('Game_Id', sql.NVarChar(20), gameId);
        request.input('RL_Id', sql.Int, rlId ? Number(rlId) : null);
        request.input('CMD_Line', sql.NVarChar(50), cmdLine);

        // Output Parameters
        request.output('SucValue', sql.Int);
        request.output('Out_Message', sql.NVarChar(200));

        // Execute SP
        const result = await request.execute('UI_Access_Query');

        res.json({
            success: result.output.SucValue === 0,
            sucValue: result.output.SucValue,
            message: result.output.Out_Message || "",
            data: result.recordset || []
        });

    } catch (err) {
        console.error('System Error:', err);

        res.status(500).json({
            success: false,
            sucValue: -1,
            message: "Database error",
            data: null
        });
    }
});

module.exports = router;