import { getServerEnv } from '../server/config/env';
import { createApiHandler } from '../server/http/vercelAdapter';

export default createApiHandler({ method: 'GET', rateLimitPerMinute: 60 }, async () => {
  const env = getServerEnv();
  return {
    ok: true,
    model: env.geminiModel,
    aiConfigured: Boolean(env.geminiApiKey),
    privateStorageConfigured: Boolean(env.firebaseStorage),
  };
});
