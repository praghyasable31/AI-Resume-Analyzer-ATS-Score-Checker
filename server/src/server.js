const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const resumeRoutes = require('./routes/resumeRoutes');
const jobDescriptionRoutes = require('./routes/jobDescriptionRoutes');
const atsRoutes = require('./routes/atsRoutes');
const resumeAnalysisRoutes = require('./routes/resumeAnalysisRoutes');
const aiRoutes = require('./routes/aiRoutes');
const analysisRoutes = require('./routes/analysisRoutes');

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/resume', resumeRoutes);
app.use('/api/job-description', jobDescriptionRoutes);
app.use('/api/ats', atsRoutes);
app.use('/api/resume-analysis', resumeAnalysisRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/analysis-history', analysisRoutes);

// Health Check Route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'AI Resume Analyzer Backend API is running',
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
