const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const config = require('../config');
const accountService = require('../services/account');
const webhookService = require('../services/webhook');

/**
 * GET /webhook
 * Webhook verification endpoint (required by Meta)
 */
router.get('/', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    console.log('Webhook verification request:', { mode, token });

    if (mode === 'subscribe' && token === config.meta.webhookVerifyToken) {
        console.log('Webhook verified successfully');
        return res.status(200).send(challenge);
    }

    console.error('Webhook verification failed');
    return res.sendStatus(403);
});

/**
 * POST /webhook
 * Receive webhook events from Meta
 */
router.post('/', async (req, res) => {
    // Verify signature
    const signature = req.headers['x-hub-signature-256'];

    if (!verifySignature(req.body, signature)) {
        console.error('Invalid webhook signature');
        return res.sendStatus(403);
    }

    // Parse body (it comes as raw buffer due to middleware config)
    let body;
    try {
        body = JSON.parse(req.body.toString());
    } catch (err) {
        console.error('Failed to parse webhook body:', err);
        return res.sendStatus(400);
    }

    // Always respond quickly to Meta
    res.sendStatus(200);

    // Process webhook asynchronously
    processWebhook(body).catch(err => {
        console.error('Error processing webhook:', err);
    });
});

/**
 * Verify Meta webhook signature
 */
function verifySignature(payload, signature) {
    if (!signature) return false;

    const expectedSignature = 'sha256=' + crypto
        .createHmac('sha256', config.meta.appSecret)
        .update(payload)
        .digest('hex');

    return crypto.timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(expectedSignature)
    );
}

/**
 * Process incoming webhook
 */
async function processWebhook(body) {
    console.log('Processing webhook:', JSON.stringify(body, null, 2));

    // Check if it's an Instagram webhook
    if (body.object !== 'instagram') {
        console.log('Not an Instagram webhook, ignoring');
        return;
    }

    // Process each entry
    for (const entry of body.entry || []) {
        await processEntry(entry);
    }
}

/**
 * Process a single webhook entry
 */
async function processEntry(entry) {
    const igUserId = entry.id;

    // Get account from database
    const account = await accountService.getAccountByIgUserId(igUserId);

    if (!account) {
        console.log(`No account found for Instagram ID: ${igUserId}`);
        return;
    }

    // Process messaging events
    for (const messaging of entry.messaging || []) {
        await processMessaging(messaging, account);
    }
}

/**
 * Process a messaging event
 */
async function processMessaging(messaging, account) {
    // Skip echo messages (messages sent by us)
    if (messaging.message?.is_echo) {
        console.log('Skipping echo message');
        return;
    }

    // Format message for n8n
    const formattedMessage = webhookService.formatInstagramMessage(messaging, account);

    console.log('Formatted message:', JSON.stringify(formattedMessage, null, 2));

    // Log incoming message
    await accountService.logMessage(account.id, 'in', messaging.message?.mid);

    // Forward to user's webhook
    if (account.webhook_url) {
        await webhookService.forwardToWebhook(account.webhook_url, formattedMessage);
    } else {
        console.log('No webhook URL configured for account');
    }
}

module.exports = router;
