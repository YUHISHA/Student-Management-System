const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./src/models/user');
const Course = require('./src/models/course');
const Subject = require('./src/models/subject');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI);

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await Course.deleteMany();
    await Subject.deleteMany();

    // Create Admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@school.com',
      password: 'admin123',
      role: 'admin',
      status: 'active'
    });

    // Create Teacher
    const teacher = await User.create({
      name: 'Teacher User',
      email: 'teacher@school.com',
      password: 'teacher123',
      role: 'teacher',
      status: 'active'
    });

    // Create Course
    const course = await Course.create({
      name: 'Bachelor of Computer Engineering',
      code: 'BE-CE',
      duration: '4 Years',
      description: 'Computer Engineering Program',
      status: 'active'
    });

    // Create Subject
    const subject = await Subject.create({
      name: 'Data Structures',
      code: 'DS101',
      course: course._id,
      semester: 3,
      creditHours: 4,
      teachers: [teacher._id],
      status: 'active'
    });

    // Create Student
    const student = await User.create({
      name: 'Student User',
      email: 'student@school.com',
      password: 'student123',
      role: 'student',
      status: 'active',
      course: course._id,
      batch: {
        year: 2024,
        section: 'A'
      }
    });

    // Assign teacher to subject
    await User.findByIdAndUpdate(teacher._id, {
      $push: { assignedSubjects: subject._id }
    });

    console.log('✅ Data seeded successfully!');
    console.log('📝 Admin:', admin.email, 'Password: admin123');
    console.log('📝 Teacher:', teacher.email, 'Password: teacher123');
    console.log('📝 Student:', student.email, 'Password: student123');

    process.exit();
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

seedData();