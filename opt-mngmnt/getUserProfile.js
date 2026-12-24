// Filename: getUserProfile.js
// Purpose: fetch user profile information
// Std API Format: dbconfig, Check parameters, response

const express = require('express');
const sql = require('mssql');
const router = express.Router();

// Route: Get user profile / LOV / login lookup data
router.get('/getUserProfile', async (req, res) => {
    try {

        const { gameId, userEmail, resetToken, cmdLine } = req.query || {};

        // Mandatory parameters
        if (!gameId || !cmdLine) {
            return res.status(400).send('Missing Parameter');
        }

        const request = new sql.Request();

        // SQL parameters, validating data types as in SP
        request.input('Game_Id', sql.NVarChar(20), gameId || null);
        request.input('User_Email', sql.NVarChar(100), userEmail || null);
        request.input('Reset_Token', sql.NVarChar(255), resetToken || null);
        request.input('CMD_Line', sql.NVarChar(50), cmdLine || null);

        const result = await request.execute('UI_User_Profile_Query');

        res.json(result.recordset);
    } catch (err) {
        console.error('Query failed:', err);
        res.status(500).send('Internal Server Error');
    }
});

module.exports = router;
