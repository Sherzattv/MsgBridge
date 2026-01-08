# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.x.x   | :white_check_mark: |

## Reporting a Vulnerability

If you discover a security vulnerability, please report it responsibly:

1. **DO NOT** open a public issue
2. Email: security@msgbridge.com (or your email)
3. Include:
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)

We will respond within 48 hours and work with you to resolve the issue.

## Security Best Practices

When using MsgBridge:

1. **Never commit `.env` files** - Use environment variables
2. **Rotate API keys regularly** - Use the regenerate feature
3. **Use HTTPS only** - Never run production without SSL
4. **Limit webhook URLs** - Only use trusted n8n instances
5. **Monitor access logs** - Check for unusual activity
