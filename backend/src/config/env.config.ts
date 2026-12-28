export interface AppEnvSummary {
  nodeEnv: string;
  port: number;
  isProduction: boolean;
  integrations: {
    database: boolean;
    redis: boolean;
    razorpay: boolean;
    razorpayWebhook: boolean;
    resend: boolean;
    smsOtp: boolean;
    objectStorage: boolean;
    insurerApi: boolean;
  };
}

/**
 * Validates required environment variables on startup without printing any secret values.
 * In production, refuses to boot with weak/placeholder JWT secrets or missing DATABASE_URL.
 */
export function validateStartupEnv(): AppEnvSummary {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const isProduction = nodeEnv === 'production';
  const port = Number(process.env.PORT || 4000);

  if (isProduction) {
    const required = ['DATABASE_URL', 'JWT_ACCESS_SECRET', 'JWT_REFRESH_SECRET'];
    const missing = required.filter((k) => !process.env[k] || process.env[k]!.length < 16);
    if (missing.length > 0) {
      throw new Error(`Missing or weak required production environment variables: ${missing.join(', ')}`);
    }
  }

  return {
    nodeEnv,
    port: Number.isFinite(port) && port > 0 ? port : 4000,
    isProduction,
    integrations: {
      database: Boolean(process.env.DATABASE_URL),
      redis: Boolean(process.env.REDIS_URL),
      razorpay: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
      razorpayWebhook: Boolean(process.env.RAZORPAY_WEBHOOK_SECRET),
      resend: Boolean(process.env.RESEND_API_KEY),
      smsOtp: Boolean(process.env.MSG91_AUTH_KEY || process.env.SMS_PROVIDER_API_KEY),
      objectStorage: Boolean(
        process.env.OBJECT_STORAGE_BUCKET && process.env.OBJECT_STORAGE_ACCESS_KEY,
      ),
      insurerApi: Boolean(process.env.INSURER_API_BASE_URL && process.env.INSURER_API_KEY),
    },
  };
}
