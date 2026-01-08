const express = require('express');
const router = express.Router();
const instagramService = require('../services/instagram');
const accountService = require('../services/account');

/**
 * Middleware: Authenticate API requests
 */
async function authenticateApiKey(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Missing or invalid authorization header' });
    }

    const apiKey = authHeader.substring(7); // Remove 'Bearer '

    try {
        const account = await accountService.getAccountByApiKey(apiKey);

        if (!account) {
            return res.status(401).json({ error: 'Invalid API key' });
        }

        req.account = account;
        next();
    } catch (err) {
        console.error('Auth error:', err);
        res.status(500).json({ error: 'Authentication failed' });
    }
}

/**
 * POST /api/v1/send
 * Send a message via Instagram
 */
router.post('/send', authenticateApiKey, async (req, res) => {
    const { recipient_id, message } = req.body;

    if (!recipient_id || !message) {
        return res.status(400).json({
            error: 'Missing required fields: recipient_id, message'
        });
    }

    try {
        const result = await instagramService.sendMessage(
            req.account.ig_user_id,
            recipient_id,
            message,
            req.account.page_access_token
        );

        // Log outgoing message
        await accountService.logMessage(req.account.id, 'out', result.message_id);

        res.json({
            success: true,
            message_id: result.message_id,
        });
    } catch (err) {
        console.error('Send message error:', err);
        res.status(500).json({
            error: 'Failed to send message',
            details: err.response?.data?.error?.message || err.message,
        });
    }
});

/**
 * GET /api/v1/account
 * Get current account info
 */
router.get('/account', authenticateApiKey, async (req, res) => {
    const stats = await accountService.getMessageStats(req.account.id);

    res.json({
        id: req.account.id,
        instagram: {
            user_id: req.account.ig_user_id,
            username: req.account.ig_username,
            name: req.account.ig_name,
            profile_picture: req.account.ig_profile_picture,
        },
        webhook_url: req.account.webhook_url,
        stats: {
            messages_today: stats,
        },
        created_at: req.account.created_at,
    });
});

/**
 * POST /api/v1/test-webhook
 * Send a test message to the configured webhook
 */
router.post('/test-webhook', authenticateApiKey, async (req, res) => {
    if (!req.account.webhook_url) {
        return res.status(400).json({ error: 'No webhook URL configured' });
    }

    const testPayload = {
        event: 'test',
        timestamp: new Date().toISOString(),
        channel: 'instagram',
        sender: {
            id: 'test_sender_id',
            username: 'test_user',
        },
        message: {
            id: 'test_message_id',
            text: 'This is a test message from MsgBridge',
            type: 'text',
        },
        account: {
            id: req.account.ig_user_id,
            username: req.account.ig_username,
        },
    };

    try {
        const webhookService = require('../services/webhook');
        const result = await webhookService.forwardToWebhook(
            req.account.webhook_url,
            testPayload
        );

        res.json({
            success: true,
            message: 'Test message sent to webhook',
            webhook_url: req.account.webhook_url,
        });
    } catch (err) {
        res.status(500).json({
            success: false,
            error: 'Failed to send test message',
            details: err.message,
        });
    }
});

/**
 * POST /api/v1/send-with-quick-replies
 * Send a message with Quick Reply buttons (for human escalation)
 */
router.post('/send-with-quick-replies', authenticateApiKey, async (req, res) => {
    const { recipient_id, message, quick_replies } = req.body;

    if (!recipient_id || !message) {
        return res.status(400).json({
            error: 'Missing required fields: recipient_id, message'
        });
    }

    // Default quick replies if not provided
    const replies = quick_replies || [
        {
            content_type: 'text',
            title: '💬 Связаться с человеком',
            payload: 'HUMAN_ESCALATION',
        },
    ];

    try {
        const result = await instagramService.sendMessageWithQuickReplies(
            req.account.ig_user_id,
            recipient_id,
            message,
            replies,
            req.account.page_access_token
        );

        await accountService.logMessage(req.account.id, 'out', result.message_id);

        res.json({
            success: true,
            message_id: result.message_id,
        });
    } catch (err) {
        console.error('Send message with quick replies error:', err);
        res.status(500).json({
            error: 'Failed to send message',
            details: err.response?.data?.error?.message || err.message,
        });
    }
});

/**
 * POST /api/v1/bot-disclosure
 * Send Bot Disclosure message (Meta Compliance requirement)
 */
router.post('/bot-disclosure', authenticateApiKey, async (req, res) => {
    const { recipient_id, custom_text } = req.body;

    if (!recipient_id) {
        return res.status(400).json({
            error: 'Missing required field: recipient_id'
        });
    }

    try {
        const disclosureText = custom_text || req.account.bot_disclosure_text;

        const result = await instagramService.sendBotDisclosure(
            req.account.ig_user_id,
            recipient_id,
            req.account.page_access_token,
            disclosureText
        );

        await accountService.logMessage(req.account.id, 'out', result.message_id);

        res.json({
            success: true,
            message_id: result.message_id,
            disclosure_sent: true,
        });
    } catch (err) {
        console.error('Send bot disclosure error:', err);
        res.status(500).json({
            error: 'Failed to send bot disclosure',
            details: err.response?.data?.error?.message || err.message,
        });
    }
});

module.exports = router;
