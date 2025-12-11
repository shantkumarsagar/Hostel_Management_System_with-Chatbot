require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const signupRoutes = require('./routes/signup');
const authRoutes = require('./routes/login'); // import the auth route
const studentRoutes = require('./routes/student');
const adminHostelRoutes = require('./routes/adminhostel');
const adminRoomsRoutes = require('./routes/adminrooms');
const studentApplicationRoutes = require('./routes/studentapplication');
const adminStudentRoutes = require('./routes/adminstudent');
const studentAllotmentRoutes = require('./routes/studentallotment');
const studentFeesRoutes = require('./routes/studentFees');
const adminFeesRoutes = require('./routes/adminFees');
const studentcomplaintRoutes = require('./routes/studentcomplaints');
const adminComplaintsRoutes = require('./routes/adminComplaints');
const adminDashboardRoutes = require('./routes/adminDashboard');
const studentDashboardRoutes = require('./routes/studentDashboard');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json());

// Use signup route
app.use('/api', signupRoutes);
app.use('/api', authRoutes); // all /api/login requests go here
app.use('/api/student', studentRoutes);
app.use('/api/adminhostel', adminHostelRoutes);
app.use('/api/adminrooms', adminRoomsRoutes);
app.use('/api', studentApplicationRoutes);
app.use('/api/adminstudent', adminStudentRoutes);
app.use('/api/studentallotment', studentAllotmentRoutes);
app.use('/api/studentfees', studentFeesRoutes);
app.use('/api/adminfees', adminFeesRoutes);
app.use('/api/complaints', studentcomplaintRoutes);
app.use('/api/admincomplaints', adminComplaintsRoutes);
app.use('/api/admin', adminDashboardRoutes);
app.use('/api/studentDashboard', studentDashboardRoutes);


app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));