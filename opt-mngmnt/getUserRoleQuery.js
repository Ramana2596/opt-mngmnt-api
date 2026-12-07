
// File: getUserRoleQuery.js
// Purpose: Fetch User Role information.
// Std API Format: GET | Type B | Returns status and recordset.

const express = require("express");
const sql = require("mssql");
const router = express.Router();

// Route: GET /api/getUserRoleQuery
router.get("/getUserRoleQuery", async (req, res) => {
  try {
    const { gameId, userId, pfId, cmdLine } = req.query;

    // Check mandatory parameters
    if (!gameId || !cmdLine) {
      return res.status(400).json({
        success: false,
        sucValue: 1,
        message: "Missing Parameter",
        data: [],
      });
    }

    const request = new sql.Request();

    // Map query params to SQL inputs
    request.input("Game_Id", sql.NVarChar(20), gameId);
    request.input("User_Id", sql.Int, userId ? Number(userId) : null);
    request.input("PF_Id", sql.Int, pfId ? Number(pfId) : null);
    request.input("CMD_Line", sql.NVarChar(50), cmdLine);

    // Define SP output parameters
    request.output("SucValue", sql.Int);
    request.output("Out_Message", sql.NVarChar(200));

    // Execute stored procedure
    const result = await request.execute("UI_User_Role_Query");

// Debug SP output
console.log("SP Output:", result.output);
console.log("SP Recordset:", result.recordset);

    const sucValue = result.output?.SucValue ?? -1;

    // Return response
    return res.json({
      success: sucValue === 0,
      sucValue,
      message: result.output?.Out_Message || "",
      data: result.recordset || [],
    });

  } catch (err) {
    console.error("getUserRoleQuery failed:", err);

    return res.status(500).json({
      success: false,
      sucValue: -1,
      message: "Database error",
      data: [],
    });
  }
});

module.exports = router;
