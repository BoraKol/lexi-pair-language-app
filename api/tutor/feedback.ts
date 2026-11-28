import { createApiHandler } from '../../server/http/vercelAdapter';
import { generateWritingFeedback } from '../../server/services/tutorService';

export default createApiHandler({ method: 'POST', rateLimitPerMinute: 25 }, async ({ body }) => {
  return generateWritingFeedback(body);
});
