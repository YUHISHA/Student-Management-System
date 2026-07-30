<div align="center">
  <h1>📚 Student Management System</h1>
  <p>A full-stack role-based platform for managing students, teachers, courses, assignments, attendance, and feedback in educational institutions.</p>

  <p>
    <img src="https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=white" alt="React">
    <img src="https://img.shields.io/badge/Express-5.2-000000?logo=express&logoColor=white" alt="Express">
    <img src="https://img.shields.io/badge/MongoDB-9.7-47A248?logo=mongodb&logoColor=white" alt="MongoDB">
    <img src="https://img.shields.io/badge/Node.js-CommonJS-339933?logo=node.js&logoColor=white" alt="Node.js">
    <img src="https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS">
    <img src="https://img.shields.io/badge/Vite-8.1-646CFF?logo=vite&logoColor=white" alt="Vite">
    <img src="https://img.shields.io/badge/license-MIT-green" alt="License">
  </p>
</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
  - [Admin](#admin)
  - [Teacher](#teacher)
  - [Student](#student)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Configuration](#configuration)
  - [Database Seeding](#database-seeding)
- [API Overview](#-api-overview)
- [Authentication](#-authentication)
- [Database Models](#-database-models)
- [Demo Credentials](#-demo-credentials)
- [Scripts](#-scripts)
- [Screenshots](#-screenshots)

---

## 📖 Overview

The **Student Management System (SMS)** is a modern web application that streamlines academic administration. It provides three distinct portals — **Admin**, **Teacher**, and **Student** — each with tailored dashboards and workflows. Built with the MERN stack (MongoDB, Express, React, Node.js), it features JWT authentication, role-based access control, and a responsive Tailwind CSS interface.

---

## ✨ Features

### Admin

| Feature | Description |
|---------|-------------|
| **User Management** | Create, update, deactivate users; bulk create students; reset passwords; filter/search by role, course, status |
| **Course Management** | CRUD operations, archive courses, view enrolled student count |
| **Subject Management** | CRUD, archive, assign/remove teachers to subjects, filter by course/semester |
| **Notice Management** | CRUD, target audience (all/students/teachers/course/batch), priority (normal/urgent), publish/expiry dates, read tracking |
| **Feedback Management** | Create forms with rating/MCQ/text questions, view aggregated anonymized results, export results |
| **Dashboard** | System-wide stats: total students, teachers, courses, subjects, active notices, pending feedback |

### Teacher

| Feature | Description |
|---------|-------------|
| **Subjects** | View assigned subjects with course details |
| **Students** | View students enrolled in a subject |
| **Study Materials** | Upload materials (file URL, topic, week, chapter) per subject |
| **Assignments** | Create/manage assignments with deadlines, max marks, attachments; open/close submissions; grade individually or in bulk |
| **Attendance** | Mark Present/Absent/Late per subject/date with audit trail (edit history); view records with filters; view statistics with <75% threshold flag |
| **Notices** | View relevant notices |

### Student

| Feature | Description |
|---------|-------------|
| **Profile** | Update phone, address, profile picture |
| **Subjects** | View enrolled course, batch, and subjects |
| **Study Materials** | View/download materials with download count tracking |
| **Assignments** | View status (open/submitted/graded/overdue/closed); submit/resubmit before deadline |
| **Grades** | View per-assignment scores and overall percentage grouped by subject |
| **Attendance** | View per-subject attendance records and overall statistics |
| **Notices** | View notices filtered by relevance; mark as read |
| **Feedback** | Submit anonymous feedback forms |
| **Dashboard** | Upcoming deadlines, unread notices, pending assignments, recent grades |

---

## 🛠️ Tech Stack

### Backend

| Category | Technology | Version |
|----------|-----------|---------|
| Runtime | Node.js | CommonJS |
| Framework | Express | ^5.2.1 |
| Database | MongoDB with Mongoose | ^9.7.3 |
| Authentication | JSON Web Token (jsonwebtoken) | ^9.0.3 |
| Password Hashing | bcryptjs | ^3.0.3 |
| CORS | cors | ^2.8.6 |
| Environment | dotenv | ^17.4.2 |

### Frontend

| Category | Technology | Version |
|----------|-----------|---------|
| UI Library | React | ^19.2.7 |
| Bundler | Vite | ^8.1.1 |
| Routing | react-router-dom | ^7.18.1 |
| HTTP Client | axios | ^1.18.1 |
| CSS Framework | Tailwind CSS | ^4.3.2 |
| UI Components | @headlessui/react | ^2.2.10 |
| Icons | @heroicons/react + react-icons | ^2.2.0 / ^5.7.0 |
| Notifications | react-hot-toast | ^2.6.0 |
| Linting | oxlint | ^1.71.0 |

---

## 📁 Project Structure

```
final-project/
├── backend/
│   ├── .env
│   ├── package.json
│   ├── server.js                  # Express entry point
│   ├── seeder.js                  # Database seeder script
│   └── src/
│       ├── config/
│       │   └── database.js        # MongoDB connection
│       ├── middleware/
│       │   └── auth.js            # JWT protect + role authorization
│       ├── models/
│       │   ├── user.js
│       │   ├── course.js
│       │   ├── subject.js
│       │   ├── assignment.js
│       │   ├── submission.js
│       │   ├── attendance.js
│       │   ├── studyMaterial.js
│       │   ├── notice.js
│       │   └── feedback.js
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── adminController.js
│       │   ├── teacherController.js
│       │   └── studentController.js
│       └── routes/
│           ├── authRoutes.js
│           ├── adminRoutes.js
│           ├── teacherRoutes.js
│           └── studentRoutes.js
│
├── frontend/
│   ├── package.json
│   ├── vite.config.js             # Vite config (port 3000, proxy /api → :5000)
│   ├── index.html
│   ├── postcss.config.cjs
│   └── src/
│       ├── main.jsx
│       ├── index.css              # Tailwind imports + custom utilities
│       ├── App.jsx                # Routes, Layout, PrivateRoute
│       ├── context/
│       │   └── AuthContext.jsx    # Auth state management
│       ├── api/
│       │   └── endpoints.js       # Axios instance + API functions
│       ├── pages/
│       │   ├── LoginPage.jsx
│       │   ├── RegisterPage.jsx
│       │   ├── DashboardPage.jsx
│       │   ├── UsersPage.jsx
│       │   ├── CoursesPage.jsx
│       │   └── SubjectsPage.jsx
│       ├── components/
│       │   ├── common/
│       │   │   ├── Navbar.jsx
│       │   │   ├── Sidebar.jsx
│       │   │   └── LoadingSpinner.jsx
│       │   ├── users/
│       │   │   ├── UserForm.jsx
│       │   │   └── UserDetail.jsx
│       │   ├── courses/
│       │   │   ├── CourseForm.jsx
│       │   │   └── CourseDetail.jsx
│       │   └── subjects/
│       │       ├── SubjectForm.jsx
│       │       └── SubjectDetail.jsx
│       └── assets/
│           ├── hero.png
│           ├── react.svg
│           └── vite.svg
│
├── SMS_DOC.md                     # Software requirements specification
└── .gitignore
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18 or higher)
- **MongoDB** (local or Atlas)
- **npm** or **yarn**

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd final-project

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Configuration

Create a `.env` file in `backend/`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/sms
JWT_SECRET=your_super_secret_key_change_this
JWT_EXPIRE=7d
```

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/sms` |
| `JWT_SECRET` | Secret key for signing JWT tokens | (required) |
| `JWT_EXPIRE` | Token expiration duration | `7d` |

### Database Seeding

```bash
cd backend
node seeder.js
```

This creates demo data with three user accounts (see [Demo Credentials](#-demo-credentials)), one course, and one subject with an assigned teacher.

### Running the Application

```bash
# Terminal 1 — Backend (port 5000)
cd backend
npm run dev

# Terminal 2 — Frontend (port 3000)
cd frontend
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. The frontend Vite dev server proxies `/api` requests to `http://localhost:5000`.

---

## 🌐 API Overview

The backend exposes four route groups under `/api`.

### Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register a new user |
| POST | `/api/auth/login` | — | Login, returns JWT |
| GET | `/api/auth/me` | Private | Get current user |
| PUT | `/api/auth/update-password` | Private | Change password |
| POST | `/api/auth/logout` | Private | Logout (stateless) |

### Admin (`/api/admin`) — `admin` role required

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/users` | List all users (paginated, filterable) |
| POST | `/api/admin/users` | Create user (any role) |
| POST | `/api/admin/students` | Create student |
| POST | `/api/admin/students/bulk` | Bulk create students |
| PUT | `/api/admin/users/:id` | Update user |
| DELETE | `/api/admin/users/:id` | Soft-delete (deactivate) user |
| PUT | `/api/admin/users/:id/reset-password` | Reset user password |
| GET | `/api/admin/courses` | List courses |
| POST | `/api/admin/courses` | Create course |
| PUT | `/api/admin/courses/:id` | Update course |
| PUT | `/api/admin/courses/:id/archive` | Archive course |
| GET | `/api/admin/subjects` | List subjects (filter: course, semester) |
| POST | `/api/admin/subjects` | Create subject |
| PUT | `/api/admin/subjects/:id` | Update subject |
| PUT | `/api/admin/subjects/:id/archive` | Archive subject |
| POST | `/api/admin/subjects/:id/assign-teacher` | Assign teacher to subject |
| DELETE | `/api/admin/subjects/:id/remove-teacher/:teacherId` | Remove teacher from subject |
| GET | `/api/admin/notices` | List notices |
| POST | `/api/admin/notices` | Create notice |
| PUT | `/api/admin/notices/:id` | Update notice |
| DELETE | `/api/admin/notices/:id` | Delete notice |
| GET | `/api/admin/feedback` | List feedback forms |
| POST | `/api/admin/feedback` | Create feedback form |
| GET | `/api/admin/feedback/:id/results` | Get aggregated results |
| GET | `/api/admin/feedback/:id/export` | Export results |
| GET | `/api/admin/dashboard` | System-wide stats |

### Teacher (`/api/teacher`) — `teacher` role required

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/teacher/subjects` | Get assigned subjects |
| GET | `/api/teacher/subjects/:id/students` | Get enrolled students |
| POST | `/api/teacher/materials` | Upload study material |
| GET | `/api/teacher/materials/subject/:subjectId` | Get materials for subject |
| POST | `/api/teacher/assignments` | Create assignment |
| GET | `/api/teacher/assignments/subject/:subjectId` | Get assignments |
| PUT | `/api/teacher/assignments/:id` | Update assignment |
| PUT | `/api/teacher/assignments/:id/toggle` | Open/close submissions |
| GET | `/api/teacher/assignments/:id/submissions` | Get all submissions |
| PUT | `/api/teacher/submissions/:id/grade` | Grade a submission |
| PUT | `/api/teacher/submissions/bulk-grade` | Bulk grade submissions |
| POST | `/api/teacher/attendance` | Take/update attendance |
| GET | `/api/teacher/attendance/subject/:subjectId` | Get attendance records |
| GET | `/api/teacher/attendance/stats/:subjectId` | Get attendance statistics |
| GET | `/api/teacher/notices` | Get relevant notices |

### Student (`/api/student`) — `student` role required

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/student/subjects` | Get enrolled subjects |
| PUT | `/api/student/profile` | Update profile |
| GET | `/api/student/materials` | Get study materials |
| PUT | `/api/student/materials/:id/download` | Download material |
| GET | `/api/student/assignments` | Get assignments with status |
| POST | `/api/student/assignments/:id/submit` | Submit/resubmit assignment |
| GET | `/api/student/assignments/:id/submission` | Get own submission |
| GET | `/api/student/attendance` | Get attendance stats |
| GET | `/api/student/marks` | Get grades |
| GET | `/api/student/notices` | Get notices (read/unread) |
| PUT | `/api/student/notices/:id/read` | Mark notice as read |
| GET | `/api/student/feedback` | Get available forms |
| POST | `/api/student/feedback/:id/submit` | Submit anonymous feedback |
| GET | `/api/student/dashboard` | Student dashboard data |

---

## 🔐 Authentication

1. **Registration**: Users register via `POST /api/auth/register` or are created by an admin. Passwords are hashed with **bcryptjs** (10 salt rounds).
2. **Login**: `POST /api/auth/login` with email + password returns a **JWT** (7-day expiry by default).
3. **Storage**: The client stores the JWT in `localStorage` under `authToken`.
4. **Authorization**: Protected routes use two middleware layers:
   - `protect` — verifies the Bearer token and loads the user.
   - `authorize(...roles)` — checks the user's role against allowed roles.
5. **Account status**: Suspended or inactive accounts are blocked at login and middleware level.

---

## 🗄️ Database Models

### User
| Field | Type | Notes |
|-------|------|-------|
| `name` | String | Required |
| `email` | String | Required, unique, lowercase |
| `password` | String | Required, min 6, `select: false` |
| `role` | String | `admin` / `teacher` / `student` |
| `status` | String | `active` / `inactive` / `suspended` |
| `profile` | Object | `{ phone, address, profilePicture, bio }` |
| `course` | ObjectId | ref: `Course` (student) |
| `batch` | Object | `{ year, section }` |
| `assignedSubjects` | [ObjectId] | ref: `Subject` (teacher) |

### Course · Subject · Assignment · Submission · Attendance · StudyMaterial · Notice · Feedback

Full schemas are in `backend/src/models/`. Key highlights:
- **Attendance** includes an `editHistory` array for audit trail.
- **Feedback** responses are stored anonymously (no student reference).
- **Notice** has a `readBy` array tracking per-user read status.
- **Assignment** supports an `isOpen` toggle for submission windows.

---

## 👤 Demo Credentials

After running the seeder (`node seeder.js`), use these accounts:

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@school.com` | `admin123` |
| **Teacher** | `teacher@school.com` | `teacher123` |
| **Student** | `student@school.com` | `student123` |

Demo data includes:
- Course: *Bachelor of Computer Engineering* (BE-CE)
- Subject: *Data Structures* (DS101, Semester 3)
- Teacher assigned to DS101, Student enrolled in BE-CE

---

## 📜 Scripts

### Backend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with nodemon (port 5000) |
| `node seeder.js` | Seed database with demo data |

### Frontend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server (port 3000) |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run oxlint |

---

## 📸 Screenshots

*(Add screenshots of the login page, admin dashboard, user management, etc. here)*

| Page | Preview |
|------|---------|
| Login | ![](frontend/src/assets/hero.png) |
| Dashboard | *(screenshot)* |

---

<div align="center">
  <p>Built with ❤️ using the MERN stack</p>
</div>
