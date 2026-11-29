import { createApiHandler } from '../../server/http/vercelAdapter.js';
import { generatePartnerReply } from '../../server/services/tutorService.js';

export default createApiHandler({ method: 'POST', rateLimitPerMinute: 25 }, async ({ body }) => {
  return generatePartnerReply(body);
});
