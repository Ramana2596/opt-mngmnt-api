
// File: getOpsPlanQuery.js
// Purpose: Fetch Ops Business Plan data.
// Std API Format: GET | Type A | Returns recordset.

const express = require("express");
const sql = require("mssql");
const router = express.Router();

// Route: GET /api/getOpsPlanQuery
router.get("/getOpsPlanQuery", async (req, res) => {
  try {
    const {
      gameId,
      gameBatch,
      gameTeam,
      productionMonth,
      operationsInputId,
      partNo,
      requiredQuantity,
      cmdLine,
    } = req.query;

    // Check mandatory parameters
    if (!gameId || !cmdLine) {
      return res.status(400).send("Missing Parameter");
    }

    // Normalize Production_Month to yyyy-mm-dd
    let prodMonth = null;
    if (productionMonth) {
      prodMonth = new Date(productionMonth).toISOString().split("T")[0];
    }

    const request = new sql.Request();

    // Map query params to SQL inputs
    request.input("Game_Id", sql.NVarChar(20), gameId);
    request.input("Game_Batch", sql.Int, gameBatch ? Number(gameBatch) : null);
    request.input("Game_Team", sql.NVarChar(10), gameTeam || null);
    request.input("Production_Month", sql.Date, prodMonth);
    request.input("Operations_Input_Id", sql.NVarChar(10), operationsInputId || null);
    request.input("Part_no", sql.NVarChar(10), partNo || null);
    request.input("Required_Quantity", sql.SmallInt, requiredQuantity ? Number(requiredQuantity) : null);
    request.input("CMD_Line", sql.NVarChar(100), cmdLine);

    // Execute stored procedure and get recordset
    const result = await request.execute("UI_Ops_Business_Plan_Query");

    return res.json(result.recordset || []);

  } catch (err) {
    console.error("getOpsPlanQuery failed:", err);
    return res.status(500).send("Internal Server Error");
  }
});

module.exports = router;
