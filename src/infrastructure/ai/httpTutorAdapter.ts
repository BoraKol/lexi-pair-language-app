import type {
  TutorGateway,
  TutorPartnerReplyRequest,
  TutorPartnerReplyResponse,
  TutorWritingFeedbackRequest,
  TutorWritingFeedbackResponse,
} from '../../domain/ports/TutorGateway';

const DEFAULT_TIMEOUT_MS = 25_000;

async function postJsonWithTimeout<TRequest, TResponse>(
  url: string,
  payload: TRequest,
  externalSignal?: AbortSignal
): Promise<TResponse> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      window.clearTimeout(timeoutId);
      throw new DOMException('Request aborted', 'AbortError');
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errBody = (await response.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };
      throw new Error(
        errBody.message || errBody.error || `Tutor request failed (${response.status})`
      );
    }

    return (await response.json()) as TResponse;
  } finally {
    window.clearTimeout(timeoutId);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

export class HttpTutorAdapter implements TutorGateway {
  requestPartnerReply(
    payload: TutorPartnerReplyRequest,
    signal?: AbortSignal
  ): Promise<TutorPartnerReplyResponse> {
    return postJsonWithTimeout<TutorPartnerReplyRequest, TutorPartnerReplyResponse>(
      '/api/tutor/reply',
      payload,
      signal
    );
  }

  requestWritingFeedback(
    payload: TutorWritingFeedbackRequest,
    signal?: AbortSignal
  ): Promise<TutorWritingFeedbackResponse> {
    return postJsonWithTimeout<TutorWritingFeedbackRequest, TutorWritingFeedbackResponse>(
      '/api/tutor/feedback',
      payload,
      signal
    );
  }
}
