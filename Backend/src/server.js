import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { app } from './app.js';
import { startExpiryJob } from './services/bookingService.js';

await connectDB();
startExpiryJob();
app.listen(env.PORT || 5000, () => console.log('SWYNC API running'));
