# Deploy
Needs Node 20+ and a host with a persistent disk (not serverless/static).
    pnpm install && pnpm build
    NODE_ENV=production DATA_DIR=/path/to/persistent/disk pnpm start
Use HTTPS (the login cookie is Secure in production). Back up DATA_DIR/db.json.

# Send real data
    curl -X POST https://YOUR-SITE/api/scan -H "Authorization: Bearer YOUR_KEY" -H "Content-Type: application/json" -d '{"text":"...","agent":"my-agent","server":"GitHub"}'
The reply has riskScore and decision; your agent must act on "blocked" itself.

After creating your own account, set ALLOW_SIGNUP=false to close public sign-up.
