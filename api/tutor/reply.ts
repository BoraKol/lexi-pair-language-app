import { createApiHandler } from '../../server/http/vercelAdapter';
import { generatePartnerReply } from '../../server/services/tutorService';

export default createApiHandler({ method: 'POST', rateLimitPerMinute: 25 }, async ({ body }) => {
  return generatePartnerReply(body);
});
