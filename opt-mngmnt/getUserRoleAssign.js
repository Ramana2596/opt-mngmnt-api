
// File: getUserRoleAssign.js
// Purpose: Fetch assigned and valid user roles.

const express = require('express');
const sql = require('mssql');

const router = express.Router();

// Fetch user role information.
router.post('/getUserRoleAssign', async (req, res) => {
    try {
        const { gameId, userId, cmdLine } = req.body;

        // Validate mandatory parameters.
        if (!gameId || !userId || !cmdLine || !Number.isInteger(Number(userId))) {
            return res.status(400).json({
                success: false,
                sucValue: 1,
                message: 'Missing or Invalid Parameters',
                data: null
            });
        }

        // Execute stored procedure using app-level DB connection.
        const request = new sql.Request();

        request.input('Game_Id', sql.NVarChar(20), gameId);
        request.input('User_Id', sql.Int, Number(userId));
        request.input('CMD_Line', sql.NVarChar(50), cmdLine);

        const result = await request.execute('UI_User_Role_Assign');

        return res.status(200).json({
            success: true,
            sucValue: 0,
            message: 'User roles fetched successfully',
            data: result.recordset || []
        });

    } catch (err) {
        console.error('User role fetch failed:', err);

        return res.status(500).json({
            success: false,
            sucValue: -1,
            message: 'Database error',
            data: null
        });
    }
});

module.exports = router;





/*


// getUserRoleAssign.js

const express = require('express');
const sql = require('mssql');
const dbConfig = require('../dbConfig');

const router = express.Router();

// DB connection at app startup (not per request)
sql.connect(dbConfig).then(() => {

    router.post('/getUserRoleAssign', async (req, res) => {
        try {
            const { gameId, userId, cmdLine } = req.body;

            if (!gameId || !userId || !cmdLine) {
                return res.status(400).json({
                    success: false,
                    code: -1,
                    message: "Missing Parameters",
                });
            }
            const request = new sql.Request();

            // SP input parameters
            request.input('Game_Id', sql.NVarChar(20), gameId);
            request.input('User_Id', sql.Int, Number(userId));
            request.input('CMD_Line', sql.NVarChar(50), cmdLine);

            // SP output parameter
            //request.output('Out_Message', sql.NVarChar(200));

            // Execute SP
            const result = await request.execute('UI_User_Role_Assign');

            // Extract return code, message, and data
            res.json(result.recordset);
            //const code = result.returnValue ?? 0;
            //const message = result.output?.Out_Message || '';
            //const data = result.recordset?.[0] || null;

            // Normal business response
            //res.json({ success: code === 0, code, message, data });

        } catch (err) {
            // SQL Error SP execution (THROW 50001)
            console.error('SQL Error:', err);
            //res.status(500).json({ success: false, code: -1, message: err.message });
            res.status(500).send('Internal Server Error');
        }
    });

}).catch(err => {
    // NW / DB onnection failure at application startup
    console.error('DB Connection Failed:', err);
});

module.exports = router;
*/