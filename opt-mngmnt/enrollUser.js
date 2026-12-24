// enrollUser.js
// Purpose: Enroll a user
// Uses API format template - dbconfig at App Level, check parameter & its data type, response

const express = require('express');
const sql = require('mssql');
const router = express.Router();

// API Name : enrollUser   Method : POST   Response : envelope

router.post('/enrollUser', async (req, res) => {
    try {
        const { gameId, userId, learnMode } = req.body || {};

        // Mandatory parameters
        if (
            gameId == null || gameId === '' ||
            userId == null ||
            learnMode == null || learnMode === ''
        ) {
            return res.status(400).send('Missing Parameter');
        }

        // Datatype and value validation
        if (
            !Number.isInteger(Number(userId)) ||
            Number(userId) <= 0 ||
            !['In-Person', 'Online'].includes(learnMode)
        ) {
            return res.status(400).send('Invalid Parameter');
        }

        // Create SQL request
        const request = new sql.Request();

        // Input parameters
        request.input('Game_Id', sql.NVarChar(20), gameId);
        request.input('User_Id', sql.Int, Number(userId));
        request.input('Learn_Mode', sql.NVarChar(20), learnMode);

        // Output parameters
        request.output('SucValue', sql.Int);
        request.output('Out_Message', sql.NVarChar(200));

        // Execute stored procedure
        const result = await request.execute('UI_Enrol_User');

        const sucValue = result.output.SucValue ?? -1;
        const message = result.output.Out_Message ?? 'Database error';
        const data = result.recordset || [];

        // Standard response order
        return res.json({
            success: sucValue === 0,
            sucValue,
            message,
            data
        });

    } catch (err) {
        console.error('enrollUser failed:', err);
        return res.status(500).send('Internal Server Error');
    }
});

module.exports = router;
