import { createApiHandler } from '../../server/http/vercelAdapter';
import { createPrivateStorageSignedUrl } from '../../server/services/privateStorageService';

export default createApiHandler({ method: 'POST', rateLimitPerMinute: 20 }, async ({ req, body }) => {
  return createPrivateStorageSignedUrl({
    authorizationHeader: req.headers.authorization,
    body,
  });
});
