const axios = require('axios');
const config = require('../config');

const GRAPH_API = `${config.meta.graphApiUrl}/${config.meta.graphApiVersion}`;

class InstagramService {
    /**
     * Generate OAuth authorization URL
     */
    getAuthUrl(state) {
        const params = new URLSearchParams({
            client_id: config.meta.appId,
            redirect_uri: config.oauth.redirectUri,
            scope: config.oauth.instagramScopes,
            response_type: 'code',
            state: state || 'default',
        });

        return `https://www.facebook.com/dialog/oauth?${params.toString()}`;
    }

    /**
     * Exchange authorization code for access token
     */
    async exchangeCodeForToken(code) {
        try {
            const response = await axios.get(`${GRAPH_API}/oauth/access_token`, {
                params: {
                    client_id: config.meta.appId,
                    client_secret: config.meta.appSecret,
                    redirect_uri: config.oauth.redirectUri,
                    code: code,
                },
            });

            return response.data;
        } catch (error) {
            console.error('Error exchanging code for token:', error.response?.data || error.message);
            throw error;
        }
    }

    /**
     * Get long-lived access token (60 days)
     */
    async getLongLivedToken(shortLivedToken) {
        try {
            const response = await axios.get(`${GRAPH_API}/oauth/access_token`, {
                params: {
                    grant_type: 'fb_exchange_token',
                    client_id: config.meta.appId,
                    client_secret: config.meta.appSecret,
                    fb_exchange_token: shortLivedToken,
                },
            });

            return response.data;
        } catch (error) {
            console.error('Error getting long-lived token:', error.response?.data || error.message);
            throw error;
        }
    }

    /**
     * Get user's Facebook pages
     */
    async getPages(accessToken) {
        try {
            const response = await axios.get(`${GRAPH_API}/me/accounts`, {
                params: {
                    access_token: accessToken,
                    fields: 'id,name,access_token,instagram_business_account',
                },
            });

            return response.data.data;
        } catch (error) {
            console.error('Error getting pages:', error.response?.data || error.message);
            throw error;
        }
    }

    /**
     * Get Instagram Business Account info
     */
    async getInstagramAccount(igAccountId, accessToken) {
        try {
            const response = await axios.get(`${GRAPH_API}/${igAccountId}`, {
                params: {
                    access_token: accessToken,
                    fields: 'id,username,name,profile_picture_url,followers_count',
                },
            });

            return response.data;
        } catch (error) {
            console.error('Error getting Instagram account:', error.response?.data || error.message);
            throw error;
        }
    }

    /**
     * Send a message via Instagram
     */
    async sendMessage(igAccountId, recipientId, message, accessToken) {
        try {
            const response = await axios.post(
                `${GRAPH_API}/${igAccountId}/messages`,
                {
                    recipient: { id: recipientId },
                    message: { text: message },
                },
                {
                    params: { access_token: accessToken },
                }
            );

            return response.data;
        } catch (error) {
            console.error('Error sending message:', error.response?.data || error.message);
            throw error;
        }
    }

    /**
     * Subscribe to webhooks for a page
     */
    async subscribeToWebhooks(pageId, pageAccessToken) {
        try {
            const response = await axios.post(
                `${GRAPH_API}/${pageId}/subscribed_apps`,
                {
                    subscribed_fields: ['messages', 'messaging_postbacks'],
                },
                {
                    params: { access_token: pageAccessToken },
                }
            );

            return response.data;
        } catch (error) {
            console.error('Error subscribing to webhooks:', error.response?.data || error.message);
            throw error;
        }
    }
}

module.exports = new InstagramService();
