const express = require('express');
const router = express.Router();
const instagramService = require('../services/instagram');
const accountService = require('../services/account');
const { v4: uuidv4 } = require('uuid');

/**
 * GET /auth/instagram
 * Start Instagram OAuth flow
 */
router.get('/instagram', (req, res) => {
    // Generate state for CSRF protection
    const state = uuidv4();
    req.session.oauthState = state;

    // For demo, use a simple user ID. In production, use real auth
    if (!req.session.userId) {
        req.session.userId = uuidv4();
    }

    const authUrl = instagramService.getAuthUrl(state);
    res.redirect(authUrl);
});

/**
 * GET /auth/instagram/callback
 * Handle OAuth callback from Meta
 */
router.get('/instagram/callback', async (req, res) => {
    const { code, state, error, error_description } = req.query;

    // Handle errors from Meta
    if (error) {
        console.error('OAuth error:', error, error_description);
        return res.redirect(`/?error=${encodeURIComponent(error_description || error)}`);
    }

    // Verify state
    if (state !== req.session.oauthState) {
        console.error('State mismatch');
        return res.redirect('/?error=invalid_state');
    }

    try {
        // Exchange code for token
        console.log('Exchanging code for token...');
        const tokenData = await instagramService.exchangeCodeForToken(code);

        // Get long-lived token
        console.log('Getting long-lived token...');
        const longLivedToken = await instagramService.getLongLivedToken(tokenData.access_token);

        // Get user's pages
        console.log('Getting pages...');
        const pages = await instagramService.getPages(longLivedToken.access_token);

        // Find page with Instagram Business Account
        const pageWithInstagram = pages.find(page => page.instagram_business_account);

        if (!pageWithInstagram) {
            return res.redirect('/?error=no_instagram_business_account');
        }

        // Get Instagram account details
        console.log('Getting Instagram account details...');
        const igAccount = await instagramService.getInstagramAccount(
            pageWithInstagram.instagram_business_account.id,
            pageWithInstagram.access_token
        );

        // Subscribe to webhooks
        console.log('Subscribing to webhooks...');
        await instagramService.subscribeToWebhooks(
            pageWithInstagram.id,
            pageWithInstagram.access_token
        );

        // Save to database
        console.log('Saving account to database...');
        await accountService.upsertAccount(req.session.userId, {
            ig_user_id: igAccount.id,
            ig_username: igAccount.username,
            ig_name: igAccount.name,
            ig_profile_picture: igAccount.profile_picture_url,
            page_id: pageWithInstagram.id,
            page_access_token: pageWithInstagram.access_token,
            access_token: longLivedToken.access_token,
        });

        console.log('Instagram connected successfully!');
        res.redirect('/?success=connected');

    } catch (err) {
        console.error('OAuth callback error:', err);
        res.redirect(`/?error=${encodeURIComponent(err.message)}`);
    }
});

/**
 * POST /auth/logout
 * Disconnect Instagram account
 */
router.post('/logout', async (req, res) => {
    try {
        const account = await accountService.getAccountByUserId(req.session.userId);

        if (account) {
            await accountService.disconnectAccount(account.id);
        }

        req.session.destroy();
        res.redirect('/');
    } catch (err) {
        console.error('Logout error:', err);
        res.redirect('/?error=logout_failed');
    }
});

module.exports = router;
