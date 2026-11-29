import { getServerEnv } from '../server/config/env.js';
import { createApiHandler } from '../server/http/vercelAdapter.js';

export default createApiHandler({ method: 'GET', rateLimitPerMinute: 60 }, async () => {
  const env = getServerEnv();
  return {
    ok: true,
    model: env.geminiModel,
    aiConfigured: Boolean(env.geminiApiKey),
    privateStorageConfigured: Boolean(env.firebaseStorage),
  };
});
