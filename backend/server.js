const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const pollRoutes = require("./routes/pollRoutes");

dotenv.config();
connectDB();

const app = express();

// CORS: allow the deployed frontend(s) from FRONTEND_URL (comma-separated) plus local dev
const allowedOrigins = [
  "http://localhost:3000",
  "https://civix-platform.vercel.app", // old Vercel site; remove once Render is live
  ...(process.env.FRONTEND_URL || "")
    .split(",")
    .map((url) => url.trim().replace(/\/$/, ""))
    .filter(Boolean),
];

const corsOptions = {
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));

app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/petitions', require('./routes/petitions'));
app.use("/api/polls", pollRoutes);

// Officer routes
app.use("/api/officer/petitions", require("./routes/officerPetitions"));
app.use("/api/officer/polls", require("./routes/officerPolls"));
app.use("/api/officer/dashboard", require("./routes/officerDashboard"));
app.use("/api/citizen/dashboard", require("./routes/citizenDashboard"));
app.use("/api/reports", require("./routes/reportRoutes"));

// Settings routes
app.use("/api/citizen/settings", require("./routes/citizenSettings"));
app.use("/api/official/settings", require("./routes/officialSettings"));

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'Civix API is running' });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
