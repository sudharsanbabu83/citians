import { onCall } from 'firebase-functions/v2/https';
import { logger } from 'firebase-functions/v2';
import type { HealthCheckResponse } from '@campusflow/shared';
import { callableOptions } from './utils/callableOptions';

export const healthCheck = onCall(callableOptions, async (): Promise<HealthCheckResponse> => {
  logger.info('healthCheck called');

  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: process.env.FUNCTIONS_EMULATOR === 'true' ? 'emulator' : 'production',
  };
});
