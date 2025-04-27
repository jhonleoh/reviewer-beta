import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Student from './models/student.js';

// Load environment variables
dotenv.config();

// Student data migrated from the client-side implementation
const students = [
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

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB');

    try {
      // Clear existing student data
      await Student.deleteMany({});
      console.log('Cleared existing student data');

      // Insert all students
      await Student.insertMany(students);
      console.log(`Successfully seeded ${students.length} students`);
    } catch (error) {
      console.error('Error seeding students:', error);
    } finally {
      mongoose.connection.close();
      console.log('MongoDB connection closed');
    }
  })
  .catch(error => {
    console.error('Error connecting to MongoDB:', error);
  });
