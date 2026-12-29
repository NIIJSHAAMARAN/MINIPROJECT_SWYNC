import 'dotenv/config';
export const env = process.env;
for (const k of ['MONGO_URI', 'JWT_SECRET', 'RAZORPAY_KEY_ID', 'RAZORPAY_KEY_SECRET'])
  if (!env[k]) throw new Error(`Missing ${k} in server/.env`);
