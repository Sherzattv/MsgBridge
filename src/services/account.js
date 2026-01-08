const supabase = require('../config/supabase');
const { v4: uuidv4 } = require('uuid');

class AccountService {
    /**
     * Create or update an Instagram account connection
     */
    async upsertAccount(userId, accountData) {
        const { data, error } = await supabase
            .from('instagram_accounts')
            .upsert({
                user_id: userId,
                ig_user_id: accountData.ig_user_id,
                ig_username: accountData.ig_username,
                ig_name: accountData.ig_name,
                ig_profile_picture: accountData.ig_profile_picture,
                page_id: accountData.page_id,
                page_access_token: accountData.page_access_token,
                access_token: accountData.access_token,
                api_key: accountData.api_key || this.generateApiKey(),
                is_active: true,
                updated_at: new Date().toISOString(),
            }, {
                onConflict: 'user_id,ig_user_id',
            })
            .select()
            .single();

        if (error) {
            console.error('Error upserting account:', error);
            throw error;
        }

        return data;
    }

    /**
     * Get account by user ID
     */
    async getAccountByUserId(userId) {
        const { data, error } = await supabase
            .from('instagram_accounts')
            .select('*')
            .eq('user_id', userId)
            .eq('is_active', true)
            .single();

        if (error && error.code !== 'PGRST116') { // Not found is ok
            console.error('Error getting account:', error);
            throw error;
        }

        return data;
    }

    /**
     * Get account by Instagram user ID (for webhook processing)
     */
    async getAccountByIgUserId(igUserId) {
        const { data, error } = await supabase
            .from('instagram_accounts')
            .select('*')
            .eq('ig_user_id', igUserId)
            .eq('is_active', true)
            .single();

        if (error && error.code !== 'PGRST116') {
            console.error('Error getting account by IG ID:', error);
            throw error;
        }

        return data;
    }

    /**
     * Get account by API key (for send message API)
     */
    async getAccountByApiKey(apiKey) {
        const { data, error } = await supabase
            .from('instagram_accounts')
            .select('*')
            .eq('api_key', apiKey)
            .eq('is_active', true)
            .single();

        if (error && error.code !== 'PGRST116') {
            console.error('Error getting account by API key:', error);
            throw error;
        }

        return data;
    }

    /**
     * Update webhook URL for an account
     */
    async updateWebhookUrl(accountId, webhookUrl) {
        const { data, error } = await supabase
            .from('instagram_accounts')
            .update({
                webhook_url: webhookUrl,
                updated_at: new Date().toISOString(),
            })
            .eq('id', accountId)
            .select()
            .single();

        if (error) {
            console.error('Error updating webhook URL:', error);
            throw error;
        }

        return data;
    }

    /**
     * Disconnect (soft delete) an account
     */
    async disconnectAccount(accountId) {
        const { data, error } = await supabase
            .from('instagram_accounts')
            .update({
                is_active: false,
                updated_at: new Date().toISOString(),
            })
            .eq('id', accountId)
            .select()
            .single();

        if (error) {
            console.error('Error disconnecting account:', error);
            throw error;
        }

        return data;
    }

    /**
     * Generate a new API key
     */
    generateApiKey() {
        return `sk_live_${uuidv4().replace(/-/g, '')}`;
    }

    /**
     * Regenerate API key for an account
     */
    async regenerateApiKey(accountId) {
        const newApiKey = this.generateApiKey();

        const { data, error } = await supabase
            .from('instagram_accounts')
            .update({
                api_key: newApiKey,
                updated_at: new Date().toISOString(),
            })
            .eq('id', accountId)
            .select()
            .single();

        if (error) {
            console.error('Error regenerating API key:', error);
            throw error;
        }

        return data;
    }

    /**
     * Log a message event
     */
    async logMessage(accountId, direction, messageId = null) {
        const { error } = await supabase
            .from('message_logs')
            .insert({
                account_id: accountId,
                direction: direction, // 'in' or 'out'
                message_id: messageId,
            });

        if (error) {
            console.error('Error logging message:', error);
            // Don't throw - logging should not break the flow
        }
    }

    /**
     * Get message stats for an account
     */
    async getMessageStats(accountId) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const { data, error } = await supabase
            .from('message_logs')
            .select('direction')
            .eq('account_id', accountId)
            .gte('created_at', today.toISOString());

        if (error) {
            console.error('Error getting message stats:', error);
            return { incoming: 0, outgoing: 0 };
        }

        const stats = {
            incoming: data.filter(m => m.direction === 'in').length,
            outgoing: data.filter(m => m.direction === 'out').length,
        };

        return stats;
    }
}

module.exports = new AccountService();
