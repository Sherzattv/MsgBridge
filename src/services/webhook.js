const axios = require('axios');

class WebhookService {
    /**
     * Forward a message to user's n8n webhook
     */
    async forwardToWebhook(webhookUrl, payload) {
        if (!webhookUrl) {
            console.log('No webhook URL configured, skipping forward');
            return null;
        }

        try {
            const response = await axios.post(webhookUrl, payload, {
                headers: {
                    'Content-Type': 'application/json',
                },
                timeout: 10000, // 10 second timeout
            });

            console.log(`Successfully forwarded to webhook: ${webhookUrl}`);
            return response.data;
        } catch (error) {
            console.error('Error forwarding to webhook:', error.message);
            // Don't throw - we don't want to fail the Meta webhook response
            return null;
        }
    }

    /**
     * Format Instagram message for n8n
     */
    formatInstagramMessage(messagingEvent, account) {
        const sender = messagingEvent.sender;
        const message = messagingEvent.message;

        return {
            event: 'message_received',
            timestamp: new Date().toISOString(),
            channel: 'instagram',
            sender: {
                id: sender.id,
                // Username will be fetched separately if needed
            },
            message: {
                id: message?.mid || null,
                text: message?.text || null,
                type: this.getMessageType(message),
                attachments: message?.attachments || null,
                reply_to: message?.reply_to || null,
            },
            account: {
                id: account.ig_user_id,
                username: account.ig_username,
            },
            raw: messagingEvent,
        };
    }

    /**
     * Determine message type
     */
    getMessageType(message) {
        if (!message) return 'unknown';
        if (message.text) return 'text';
        if (message.attachments) {
            const attachment = message.attachments[0];
            return attachment?.type || 'attachment';
        }
        if (message.is_deleted) return 'deleted';
        if (message.is_echo) return 'echo';
        return 'unknown';
    }
}

module.exports = new WebhookService();
