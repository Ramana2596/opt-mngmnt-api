
// File: loginOAuthUser.js
// Authenticate OAuth user (email) and return profile
// Std API Format

const express = require('express');
const sql = require('mssql');
const router = express.Router();

// Route: OAuth user authentication
router.post('/loginOAuthUser', async (req, res) => {
    try {

console.log('--- OAUTH LOGIN API ---');
console.log('Session ID:', req.sessionID);
console.log('Authenticated:', req.isAuthenticated?.());
console.log('User Email:', req.user?.User_Email);


        // Verify Passport session - function and if user is authenticated
        if (!req.isAuthenticated || !req.isAuthenticated()) {
            return res.status(401).send('Unauthorized');
        }

        // Get authenticated email
        const email = req.user?.User_Email;

        if (!email) {
            return res.status(401).send('Unauthorized');
        }

        // Validate command from frontend
        const { cmdLine } = req.body;

        if (cmdLine !== 'OAuth_User') {
            return res.status(400).send('Invalid Parameter');
        }

        // Execute stored procedure
        const request = new sql.Request();

        request.input('Game_Id', sql.NVarChar(20), 'OpsMgt');
        request.input('User_Email', sql.NVarChar(100), email);
        request.input('Reset_Token', sql.NVarChar(255), null);
        request.input('CMD_Line', sql.NVarChar(50), cmdLine);

        const result = await request.execute('UI_User_Profile_Query');

        // Type A response
        return res.json(result.recordset || []);

    } catch (err) {
        console.error('OAuth login failed:', err);
        return res.status(500).send('Internal Server Error');
    }
});

module.exports = router;



/*

// File: loginOAuthUser.js
// Authenticate OAuth user by email and return streamlined session properties

const express = require('express');
const sql = require('mssql');
const router = express.Router();

// Route: OAuth user authentication
router.post('/loginOAuthUser', async (req, res) => {
    try {
        // Extract OAuth login information
        const { email,cmdLine } = req.body;

        // Validate mandatory input
        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required'
            });
        }

        // Create SQL request using app-level DB connection
        const request = new sql.Request();

        // Pass parameters to stored procedure
        request.input('Game_Id', sql.NVarChar, 'OpsMgt');
        request.input('User_Email', sql.NVarChar, email);
        request.input('CMD_Line', sql.NVarChar, cmdLine);

        const result = await request.execute('UI_User_Profile_Query');

        // User not found
        if (!result.recordset || result.recordset.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Return user profile
        return res.json(result.recordset);

    } catch (err) {
        console.error('OAuth authentication process failed:', err);

        return res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
});

module.exports = router;

*/
