# 📚 COMPLETE SIMS SYSTEM GUIDE
## Student Internship Management System - File Structure & Code Explanation

---

## 🏗️ PROJECT STRUCTURE OVERVIEW

```
SIMS/
├── sims-backend/          ← Backend (Laravel PHP)
├── frontend/              ← Frontend (Next.js React)
├── diagrams/              ← System diagrams
├── start_servers.bat      ← Start both servers
└── [documentation files]  ← Various .txt guides
```

---

## 🔧 BACKEND (sims-backend/) - Laravel PHP

### 📁 Core Backend Structure

```
sims-backend/
├── app/
│   ├── Http/Controllers/  ← API Controllers (Business Logic)
│   └── Models/           ← Database Models
├── database/
│   ├── migrations/       ← Database Schema
│   └── seeders/         ← Sample Data
├── routes/
│   └── api.php          ← API Routes
├── config/              ← Configuration Files
└── .env                 ← Environment Variables
```

### 🎮 CONTROLLERS (Business Logic)

#### 1. **AdminController.php** - Admin Management
```php
// What it does:
- Manages all users (create, edit, delete)
- Manages applications (approve/reject)
- Generates reports and analytics
- Manages internships status
- Handles system overview

// Key Methods:
- getUsers() - List all users
- createUser() - Create new user
- manageApplication() - Approve/reject applications
- getAnalytics() - System statistics
- generateReports() - Various reports
```

#### 2. **AuthController.php** - Authentication
```php
// What it does:
- User login/logout
- Password verification
- Token management (Sanctum)
- User registration

// Key Methods:
- login() - User authentication
- logout() - End session
- register() - New user signup
```

#### 3. **StudentController.php** - Student Functions
```php
// What it does:
- Student profile management
- Browse internships
- Submit applications
- Submit reports
- View evaluations

// Key Methods:
- getProfile() - Student info
- browseInternships() - Available internships
- submitApplication() - Apply for internship
- submitReport() - Weekly/final reports
- getMyApplications() - Student's applications
```

#### 4. **SupervisorController.php** - University Supervisor
```php
// What it does:
- Review student applications
- Approve/reject applications (academic side)
- Monitor supervised students
- Submit evaluations
- View student reports

// Key Methods:
- getPendingApplications() - Applications to review
- approveApplication() - Academic approval
- getSupervisedStudents() - Assigned students
- submitEvaluation() - Grade students
```

#### 5. **MentorController.php** - Company Mentor
```php
// What it does:
- Create internship postings
- Manage company internships
- Review applications (industry side)
- Monitor interns
- Submit evaluations

// Key Methods:
- createInternship() - Post new internship
- getMyInternships() - Company's internships
- acceptApplication() - Industry approval
- getInternReports() - Intern progress reports
```

### 🗄️ MODELS (Database Structure)

#### 1. **User.php** - Base User Model
```php
// Fields:
- id, name, email, password, role
- role: 'student', 'supervisor', 'mentor', 'admin'

// Relationships:
- hasOne Student, Supervisor, Mentor profiles
```

#### 2. **Application.php** - Internship Applications
```php
// Fields:
- internship_id, student_id, status
- supervisor_approved, mentor_approved
- supervisor_comments, mentor_comments, admin_comments
- cover_letter, resume_url

// Status Values:
- 'submitted' - Initial application
- 'under_academic_review' - Supervisor reviewing
- 'under_industry_review' - Mentor reviewing
- 'accepted' - Both approved
- 'rejected' - Either rejected
```

#### 3. **Internship.php** - Internship Postings
```php
// Fields:
- title, description, duration, location
- requirements, company_name, posted_by
- deadline, status

// Status Values:
- 'draft' - Being created
- 'active' - Open for applications
- 'closed' - No longer accepting
- 'archived' - Completed
```

### 🛣️ API ROUTES (routes/api.php)

```php
// Public Routes:
POST /auth/login          - User login
POST /auth/register       - User registration
GET  /internships         - Browse internships

// Protected Routes (require login):
// Student Routes:
GET  /student/profile     - Get student info
GET  /student/internships - Browse internships
POST /student/applications - Submit application
GET  /student/reports     - View my reports

// Admin Routes:
GET  /admin/users         - Manage users
GET  /admin/applications  - Manage applications
GET  /admin/analytics     - System statistics
GET  /admin/reports       - Generate reports

// Supervisor Routes:
GET  /supervisor/applications - Review applications
GET  /supervisor/students     - Supervised students

// Mentor Routes:
POST /mentor/internships      - Create internship
GET  /mentor/applications     - Review applications
```

---

## 🎨 FRONTEND (frontend/) - Next.js React

### 📁 Frontend Structure

```
frontend/
├── pages/                 ← All web pages
│   ├── admin/            ← Admin dashboard pages
│   ├── student/          ← Student portal pages
│   ├── supervisor/       ← Supervisor pages
│   ├── mentor/           ← Mentor pages
│   ├── login.js          ← Login page
│   └── register.js       ← Registration page
├── components/           ← Reusable components
├── services/             ← API communication
├── styles.css            ← Global styles
└── package.json          ← Dependencies
```

### 🏠 DASHBOARD PAGES EXPLAINED

#### 1. **Admin Dashboard** (`/admin/dashboard.js`)
```javascript
// What it shows:
- Total users, internships, applications
- Pending account requests
- Recent activity
- Quick statistics
- Navigation to all admin functions

// Key Features:
- User management
- Application oversight
- System reports
- Analytics
```

#### 2. **Student Dashboard** (`/student/dashboard.js`)
```javascript
// What it shows:
- Available internships count
- My applications status
- Recent applications
- Quick actions (browse, apply)

// Navigation to:
- Browse Internships
- My Applications
- Submit Reports
- View Evaluations
```

#### 3. **Supervisor Dashboard** (`/supervisor/dashboard.js`)
```javascript
// What it shows:
- Pending applications to review
- Supervised students count
- Recent activity
- Quick actions

// Navigation to:
- Review Applications
- Supervised Students
- Submit Evaluations
- View Reports
```

#### 4. **Mentor Dashboard** (`/mentor/dashboard.js`)
```javascript
// What it shows:
- My internship postings
- Pending applications
- Active interns
- Quick actions

// Navigation to:
- Create Internship
- Manage Applications
- View Intern Reports
- Submit Evaluations
```

### 🔗 API SERVICE (`services/api.js`)

```javascript
// What it does:
- Handles all communication with backend
- Manages authentication tokens
- Provides functions for each user role

// Key Functions:
- login(email, password) - User authentication
- studentAPI.getInternships() - Browse internships
- adminAPI.getUsers() - Admin user management
- supervisorAPI.getApplications() - Review applications
```

---

## 🔄 HOW THE SYSTEM WORKS

### 📋 Application Flow

```
1. STUDENT applies for internship
   ↓
2. SUPERVISOR reviews (academic requirements)
   ↓
3. MENTOR reviews (company fit)
   ↓
4. If both approve → ACCEPTED
   If either rejects → REJECTED
   ↓
5. ADMIN can override any decision
```

### 👥 User Roles & Permissions

#### **ADMIN** (System Administrator)
- **Can do:** Everything
- **Dashboard:** System overview, user management
- **Key pages:** Users, Applications, Reports, Analytics

#### **STUDENT** (University Student)
- **Can do:** Browse internships, apply, submit reports
- **Dashboard:** Available internships, my applications
- **Key pages:** Internships, Applications, Reports

#### **SUPERVISOR** (University Teacher)
- **Can do:** Review applications (academic side), evaluate students
- **Dashboard:** Pending applications, supervised students
- **Key pages:** Applications, Students, Evaluations

#### **MENTOR** (Company Representative)
- **Can do:** Post internships, review applications (industry side)
- **Dashboard:** My internships, pending applications
- **Key pages:** Internships, Applications, Interns

---

## 🗄️ DATABASE STRUCTURE

### Main Tables:
1. **users** - All system users
2. **students** - Student profiles
3. **university_supervisors** - Supervisor profiles
4. **company_mentors** - Mentor profiles
5. **internships** - Internship postings
6. **applications** - Student applications
7. **reports** - Student progress reports
8. **evaluations** - Performance evaluations
9. **notifications** - System notifications

---

## 🚀 SYSTEM FEATURES

### ✅ Current Working Features:
- User authentication (login/logout)
- Role-based dashboards
- Internship management
- Application workflow
- Report submission
- Evaluation system
- Admin management
- Analytics and reports
- Notification system

### 🔧 Recent Fixes Applied:
- Analytics page (MySQL compatibility)
- Reports page (date functions)
- Application management (status filtering)
- Admin comments (reason field)
- Database migration (SQLite → MySQL)

---

This guide covers the complete system architecture. Each file serves a specific purpose in the internship management workflow, from student applications to admin oversight.