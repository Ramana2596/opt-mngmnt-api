
// File: userFeedback.js
// Purpose: Get user feedback config and submit feedback
// Std API Format: POST, response Envelope, parameter check

const express = require('express');
const router = express.Router();
const sql = require('mssql');

// Route POST - handler based on cmdLine
router.post('/userFeedback', async (req, res) => {
    const { cmdLine } = req.body;

    if (cmdLine === 'Get_Config') return handleGetConfig(res);
    if (cmdLine === 'Submit') return handleSubmit(req, res);

    return res.status(400).json({
        success: false,
        sucValue: 1,
        message: 'Invalid cmdLine.',
        data: null
    });
});

// Fetch feedback widgets and options
async function handleGetConfig(res) {
    try {
        const result = await new sql.Request().execute('UI_Feedback_Query');

        return res.json({
            success: true,
            sucValue: 0,
            message: '',
            data: {
                widgets: result.recordsets?.[0] || [],
                options: result.recordsets?.[1] || []
            }
        });

    } catch (err) {
        console.error('[Feedback Query Error]', err);

        return res.status(500).json({
            success: false,
            sucValue: -1,
            message: 'Failed to load feedback config.',
            data: null
        });
    }
}

// Validate and submit feedback
async function handleSubmit(req, res) {
    const {
        userId,
        uiId,
        feedbackWidgetId,
        feedbackOptionId,
        feedback,
        rating
    } = req.body;

    // Validate parameters
    if (!userId) {
        return res.status(400).json({
            success: false,
            sucValue: 1,
            message: 'Please log in.',
            data: null
        });
    }

    if (!uiId || !feedbackWidgetId || !feedbackOptionId) {
        return res.status(400).json({
            success: false,
            sucValue: 1,
            message: 'Missing required feedback fields.',
            data: null
        });
    }

    try {
        const request = new sql.Request();

        // SP Inputs
        request.input('User_Id', sql.Int, Number(userId));
        request.input('UI_Id', sql.NVarChar(20), uiId);
        request.input('Feedback_Widget_Id', sql.TinyInt, Number(feedbackWidgetId));
        request.input('Feedback_Option_Id', sql.TinyInt, Number(feedbackOptionId));
        request.input('Feedback', sql.NVarChar(2000), feedback ?? null);
        request.input('Rating', sql.TinyInt, rating ?? null);

        // SP Outputs
        request.output('SucValue', sql.Int);
        request.output('Out_Message', sql.NVarChar(200));

        // Execute SP
        const result = await request.execute('UI_Feedback_Trans');

        const sucValue = result.output.SucValue;
        const outMessage = result.output.Out_Message || '';

        return res.status(sucValue === 0 ? 200 : 422).json({
            success: sucValue === 0,
            sucValue,
            message: outMessage,
            data: null
        });

    } catch (err) {
        console.error('[Feedback Submit Error]', err);

        return res.status(500).json({
            success: false,
            sucValue: -1,
            message: 'Internal server error.',
            data: null
        });
    }
}

module.exports = router;
