// Dispatches pending webhooks from the Transactional Outbox queue

import { prisma } from '../lib/prisma.js';
import { signWebhookPayload } from '../lib/webhookSigner.js';

async function recordFailureAndScheduleRetry(event, { statusCode = null, responseText = null, errorMessage = null, startTime }) {
  const nextRetry = event.retryCount + 1;
  const isDead = nextRetry >= event.maxRetries;
  const nextRetryAt = new Date(Date.now() + Math.pow(2, nextRetry) * 60 * 1000);

  await prisma.outboxEvent.update({
    where: { id: event.id },
    data: {
      retryCount: nextRetry,
      nextRetryAt,
      status: isDead ? "DEAD_LETTER" : "PENDING",
    },
  });

  await prisma.webhookDeliveryLog.create({
    data: {
      statusCode,
      durationMs: Date.now() - startTime,
      responseBody: responseText ? responseText.slice(0, 500) : null,
      error: errorMessage,
      attemptNumber: nextRetry,
      eventId: event.id,
      subscriptionId: event.subscriptionId,
    },
  });
}

export async function dispatchWebhook() {
  const pendingEvents = await prisma.outboxEvent.findMany({
    where: {
      status: "PENDING",
      nextRetryAt: { lte: new Date() },
    },
    include: { subscription: true },
    orderBy: { nextRetryAt: "asc" },
    take: 10,
  });

  for (const event of pendingEvents) {
    const rawBody = JSON.stringify({
      id: event.id,
      event: event.eventType,
      createdAt: new Date().toISOString(),
      data: event.payload,
    });

    const signedBody = signWebhookPayload(rawBody, event.subscription.secretKey);
    const startTime = Date.now();

    try {
      const response = await fetch(event.subscription.url, {
        method: "POST",
        body: rawBody,
        headers: {
          "Content-Type": "application/json",
          "x-govtapp-signature": signedBody,
          "x-govtapp-event": event.eventType,
          "x-govtapp-delivery": event.idempotencyKey,
        },
        signal: AbortSignal.timeout(5000),
      });

      const responseText = await response.text().catch(() => "");

      if (response.ok) {
        await prisma.outboxEvent.update({
          where: { id: event.id },
          data: { status: "DELIVERED" },
        });

        await prisma.webhookDeliveryLog.create({
          data: {
            statusCode: response.status,
            durationMs: Date.now() - startTime,
            responseBody: responseText ? responseText.slice(0, 500) : null,
            error: null,
            attemptNumber: event.retryCount + 1,
            eventId: event.id,
            subscriptionId: event.subscriptionId,
          },
        });
      } else {
        await recordFailureAndScheduleRetry(event, {
          statusCode: response.status,
          responseText,
          errorMessage: `HTTP ${response.status}`,
          startTime,
        });
      }
    } catch (err) {
      await recordFailureAndScheduleRetry(event, {
        statusCode: null,
        responseText: null,
        errorMessage: err.message || "Request failed",
        startTime,
      });
    }
  }
}
