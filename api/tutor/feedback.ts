import { createApiHandler } from '../../server/http/vercelAdapter.js';
import { generateWritingFeedback } from '../../server/services/tutorService.js';

export default createApiHandler({ method: 'POST', rateLimitPerMinute: 25 }, async ({ body }) => {
  return generateWritingFeedback(body);
});
