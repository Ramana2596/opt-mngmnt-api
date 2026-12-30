
// File    : updateStrategyMaster.js
// Purpose : Add / Update / Delete Strategy using UI_Strategy_Mst_Trans
// Note    : DB connection is opened at App level

const express = require('express');
const sql = require('mssql');
const router = express.Router();

const COMMANDS = ['Add_Strategy', 'Update_Strategy', 'Delete_Strategy'];

router.post('/updateStrategyMaster', async (req, res) => {
    const { cmdLine, strategyMasterArray, createdBy } = req.body || {};
    const userId = Number(createdBy);

    // Validate request parameters
    if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({
            success: false,
            sucValue: 1,
            message: 'Valid userId is required',
            data: null
        });
    }

    if (!COMMANDS.includes(cmdLine) || !Array.isArray(strategyMasterArray) || strategyMasterArray.length === 0) {
        return res.status(400).json({
            success: false,
            sucValue: 1,
            message: 'Invalid request parameters',
            data: null
        });
    }

    const results = [];

    try {
        // Process each strategy independently
        for (const row of strategyMasterArray) {
            try {
                const result = await new sql.Request()
                    .input('Game_Id', sql.NVarChar(20), row?.gameId || null)
                    .input('Strategy_Id', sql.NVarChar(10), row?.strategyId || null)
                    .input('Strategy', sql.NVarChar(100), row?.strategy?.trim() || null)
                    .input('BE_Code', sql.NVarChar(5), row?.beCode || null)
                    .input('Usage_Status', sql.NVarChar(10), null)
                    .input('Cost_Type', sql.NVarChar(20), row?.costType || null)
                    .input('Mutual_X_Group', sql.NVarChar(2), row?.mutualGroup?.trim() || null)
                    .input('Created_by', sql.Int, userId)
                    .input('CMD_Line', sql.NVarChar(50), cmdLine)
                    .output('SucValue', sql.Int)
                    .output('Out_Message', sql.NVarChar(200))
                    .execute('dbo.UI_Strategy_Mst_Trans');

                results.push({
                    strategy: row?.strategy || row?.strategyId,
                    sucValue: result.output.SucValue ?? -1,
                    message: result.output.Out_Message || 'No message returned.'
                });

            } catch (err) {
                console.error('Strategy processing failed:', err);

                results.push({
                    strategy: row?.strategy || row?.strategyId,
                    sucValue: -1,
                    message: err.originalError?.info?.message || err.message || 'Database error'
                });
            }
        }

        // Determine overall response status
        const allSuccess = results.every(row => row.sucValue === 0);
        const hasDbError = results.some(row => row.sucValue === -1);

        const sucValue = allSuccess ? 0 : hasDbError ? -1 : 1;

        return res.status(200).json({
            success: allSuccess,
            sucValue,
            message: allSuccess
                ? 'Strategy Master data processed successfully'
                : 'Some strategies could not be processed. Check individual results.',
            data: results
        });

    } catch (err) {
        console.error('updateStrategyMaster failed:', err);

        return res.status(500).json({
            success: false,
            sucValue: -1,
            message: err.originalError?.info?.message || err.message || 'Database error',
            data: results
        });
    }
});

module.exports = router;


/*
const express = require('express');
const sql = require('mssql');
const dbConfig = require('../../dbConfig');
const moment = require('moment');
const router = express.Router();

function getFormattedDate(marketFactorInfoObj) {
    const date = marketFactorInfoObj?.productionMonth !== 'null' ? `'${moment(marketFactorInfoObj?.productionMonth, 'YYYY-MM-DD').format('YYYY-MM-DD')}'` : null;
    return date;
}

sql.connect(dbConfig).then(() => {
    router.post('/updateStrategyMaster', async (req, res) => {
        if (req?.body?.cmdLine) {
            const strategyMaster = req?.body?.strategyMasterArray;

            try {
                const queries = strategyMaster.map(strategyMasterObj => {
                    const framedQuery = `
                    EXEC [dbo].[UI_Strategy_Mst_Trans] 
                        @Game_Id = ${strategyMasterObj?.gameId ? `'${strategyMasterObj.gameId}'` : 'NULL'},
                        @Strategy_Id = ${strategyMasterObj?.strategyId ? `'${strategyMasterObj.strategyId}'` : 'NULL'},
                        @Strategy = ${strategyMasterObj?.strategy ? `'${strategyMasterObj.strategy}'` : 'NULL'},
                        @Business_Enabler = ${strategyMasterObj?.businessEnabler ? `'${strategyMasterObj.businessEnabler}'` : 'NULL'},
                        @Cost_Type = ${strategyMasterObj?.costType ? `'${strategyMasterObj.costType}'` : 'NULL'},
                        @Mutual_X_Group = ${strategyMasterObj?.mutualGroup ? `'${strategyMasterObj.mutualGroup}'` : 'NULL'},
                        @Created_by = 'System User',
                        @CMB_Line = ${req?.body?.cmdLine ? `'${req.body.cmdLine}'` : 'NULL'}
                    `;
                    if (req?.body?.cmdLine === 'Delete_Strategy') {
                        console.log(framedQuery);
                    }
                    return sql.query(framedQuery);
                });
                const results = await Promise.all(queries);
                res.json(results.map(result => result.recordset));
            } catch (err) {
                console.error('Query failed:', err);

                if (err.originalError && err.originalError.info && err.originalError.info.message) {
                    const errorMessage = err.originalError.info.message;
                    res.status(400).send({ error: errorMessage });
                } else {
                    res.status(500).send('Internal Server Error');
                }
            }
        } else {
            res.status(400).send('cmdLine is required');
        }
    });
});

module.exports = router;
*/