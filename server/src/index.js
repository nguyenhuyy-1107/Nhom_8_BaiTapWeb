const env = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');

connectDB()
  .then(() => app.listen(env.port, () => console.log(`H&H API chạy tại http://localhost:${env.port}`)))
  .catch(err => { console.error('Không khởi động được:', err.message); process.exit(1); });
