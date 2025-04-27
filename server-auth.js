import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// CORS configuration to allow requests from your frontend domain
const corsOptions = {
  origin: ['https://reviewer.cavcount.app', 'http://localhost:5173', 'https://reviewer-beta-jhonleohs-projects.vercel.app/'],
  methods: ['GET', 'POST'],
  credentials: true,
  optionsSuccessStatus: 204
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json());

// Student data - only accessible server-side
const studentData = [
  { studentNumber: "202413284", name: "Merk" },
  { studentNumber: "202413680", name: "Riz" },
  { studentNumber: "202414032", name: "Cecille" },
  { studentNumber: "202413247", name: "Allyson" },
  { studentNumber: "202413457", name: "Mary Grace" },
  { studentNumber: "202413507", name: "Glen Mar" },
  { studentNumber: "202413769", name: "Justine" },
  { studentNumber: "202413274", name: "Francis" },
  { studentNumber: "202413885", name: "Marc Ver" },
  { studentNumber: "202413386", name: "Bench" },
  { studentNumber: "202413600", name: "Ronjerald" },
  { studentNumber: "202413128", name: "Kathleen" },
  { studentNumber: "202413538", name: "Jasper" },
  { studentNumber: "202413426", name: "Sean" },
  { studentNumber: "202413474", name: "Victorio" },
  { studentNumber: "202413589", name: "Zurri" },
  { studentNumber: "202413438", name: "Adam" },
  { studentNumber: "202413643", name: "Chris" },
  { studentNumber: "202413419", name: "Jomar" },
  { studentNumber: "202413508", name: "Redzail" },
  { studentNumber: "202413729", name: "Shevei" },
  { studentNumber: "202413666", name: "Leo" },
  { studentNumber: "202413142", name: "Aeron" },
  { studentNumber: "202413948", name: "Josh" },
  { studentNumber: "202413930", name: "John Patrick" },
  { studentNumber: "202413562", name: "Jaime" },
  { studentNumber: "202413222", name: "Aira" },
  { studentNumber: "202413624", name: "Gwyn" },
  { studentNumber: "202413568", name: "Nedielyn" },
  { studentNumber: "202413798", name: "Shawn" },
  { studentNumber: "202413957", name: "RONQUILLO" },
  { studentNumber: "202414004", name: "Nikolyn" },
  { studentNumber: "202413494", name: "Jane" },
  { studentNumber: "202413350", name: "SAMIANO" },
  { studentNumber: "202413397", name: "Yuan" },
  { studentNumber: "202414080", name: "SANTULAN" },
  { studentNumber: "202413318", name: "Samantha" },
  { studentNumber: "202413977", name: "Adrian" },
  { studentNumber: "202413525", name: "Dave" },
  { studentNumber: "20242024", name: "Test User" } // Test user
];

// Root endpoint for testing
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Student Authentication API is running'
  });
});

// Student authentication endpoint
app.post('/api/students/authenticate', (req, res) => {
  console.log('Authentication request received:', req.body);

  const { studentNumber } = req.body;

  if (!studentNumber) {
    console.log('Missing student number in request');
    return res.status(400).json({
      success: false,
      errorMessage: 'Student number is required'
    });
  }

  // Find the student in our data
  const student = studentData.find(s => s.studentNumber === studentNumber);

  if (student) {
    console.log('Student authenticated successfully:', student.studentNumber);
    // Return success with student data
    return res.status(200).json({
      success: true,
      student: {
        studentNumber: student.studentNumber,
        name: student.name
      }
    });
  } else {
    console.log('Invalid student number:', studentNumber);
    // Student not found
    return res.status(401).json({
      success: false,
      errorMessage: "Invalid student number. Please try again."
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Authentication API is running'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Authentication server is running on port ${PORT}`);
  console.log(`Test authentication endpoint: http://localhost:${PORT}/api/students/authenticate`);
});
