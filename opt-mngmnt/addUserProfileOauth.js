// File: addUserProfileOauth.js
// Purpose: Register an OAuth-verified user without a password

// Required libraries
const express = require('express');
const sql = require('mssql');
const router = express.Router();

// Route: create profile for a signed-in OAuth user
router.post('/addUserProfileOauth', async (req, res) => {
    try {
        // Allow only a signed-in OAuth user
        if (!req.isAuthenticated?.() || !req.user?.User_Email) {
            return res.status(401).json({
                sucValue: -1,
                message: 'Please sign in with Google again'
            });
        }

        // Take email from the session, never from the browser
        const email = req.user.User_Email;

        // Read form values sent by the frontend
        const { name, pfId, countryId } = req.body;

        // Check required inputs
        if (!name?.trim() || !pfId || !countryId) {
            return res.status(400).json({
                sucValue: 1,
                message: 'Name, Profession and Country are required'
            });
        }

        // Create SQL request
        const request = new sql.Request();

        // Input parameters (Password is left NULL)
        request.input('User_Name', sql.NVarChar(50), name.trim());
        request.input('User_Email', sql.NVarChar(100), email);
        request.input('PF_Id', sql.Int, pfId);
        request.input('Country_Id', sql.Int, countryId);

        // Mark as OAuth user
        request.input('Trust_Level', sql.Int, 2);

        // Output parameters
        request.output('User_Id', sql.Int);
        request.output('SucValue', sql.Int);
        request.output('Out_Message', sql.NVarChar(200));

        // Run the existing Add procedure
        const { output } = await request.execute('UI_User_Profile_Trans_Add');

        // Database error: log the detail, show a simple message
        if (output.SucValue === -1) {
            console.error('addUserProfileOauth SP:', output.Out_Message);
            return res.status(500).json({
                sucValue: -1,
                message: 'Unable to create account'
            });
        }

        // Send success or business-rule message
        return res.json({
            sucValue: output.SucValue,
            message: output.Out_Message,
            data: { userId: output.User_Id ?? null }
        });

    } catch (err) {
        // Unexpected server error
        console.error('addUserProfileOauth Error:', err);
        return res.status(500).json({
            sucValue: -1,
            message: 'Unable to create account'
        });
    }
});

// Export router for app.js to load
module.exports = router;