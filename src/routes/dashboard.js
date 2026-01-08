const express = require('express');
const router = express.Router();
const accountService = require('../services/account');
const config = require('../config');
const { v4: uuidv4 } = require('uuid');

/**
 * Middleware: Ensure user has session
 */
function ensureSession(req, res, next) {
    if (!req.session.userId) {
        req.session.userId = uuidv4();
    }
    next();
}

/**
 * GET /
 * Main dashboard page
 */
router.get('/', ensureSession, async (req, res) => {
    try {
        const account = await accountService.getAccountByUserId(req.session.userId);
        const stats = account ? await accountService.getMessageStats(account.id) : null;

        res.render('dashboard', {
            account,
            stats,
            error: req.query.error,
            success: req.query.success,
            baseUrl: config.baseUrl,
        });
    } catch (err) {
        console.error('Dashboard error:', err);
        res.render('dashboard', {
            account: null,
            stats: null,
            error: 'Failed to load dashboard',
            success: null,
            baseUrl: config.baseUrl,
        });
    }
});

/**
 * POST /settings/webhook
 * Update webhook URL
 */
router.post('/settings/webhook', ensureSession, async (req, res) => {
    const { webhook_url } = req.body;

    try {
        const account = await accountService.getAccountByUserId(req.session.userId);

        if (!account) {
            return res.redirect('/?error=no_account');
        }

        await accountService.updateWebhookUrl(account.id, webhook_url);
        res.redirect('/?success=webhook_updated');
    } catch (err) {
        console.error('Update webhook error:', err);
        res.redirect('/?error=update_failed');
    }
});

/**
 * POST /settings/regenerate-key
 * Regenerate API key
 */
router.post('/settings/regenerate-key', ensureSession, async (req, res) => {
    try {
        const account = await accountService.getAccountByUserId(req.session.userId);

        if (!account) {
            return res.redirect('/?error=no_account');
        }

        await accountService.regenerateApiKey(account.id);
        res.redirect('/?success=key_regenerated');
    } catch (err) {
        console.error('Regenerate key error:', err);
        res.redirect('/?error=regenerate_failed');
    }
});

/**
 * POST /disconnect
 * Disconnect Instagram account
 */
router.post('/disconnect', ensureSession, async (req, res) => {
    try {
        const account = await accountService.getAccountByUserId(req.session.userId);

        if (account) {
            await accountService.disconnectAccount(account.id);
        }

        res.redirect('/?success=disconnected');
    } catch (err) {
        console.error('Disconnect error:', err);
        res.redirect('/?error=disconnect_failed');
    }
});

module.exports = router;
