# 🏠 DASHBOARD DETAILED EXPLANATION
## How Each Dashboard Works - Code & Functionality

---

## 🎯 DASHBOARD OVERVIEW

Each user role has a customized dashboard showing relevant information and quick actions.

---

## 👑 ADMIN DASHBOARD

### 📍 File: `frontend/pages/admin/dashboard.js`

#### 🔍 What Admin Sees:
```javascript
// Statistics Cards:
- Total Users: 17
- Total Students: 14  
- Total Supervisors: 1
- Total Mentors: 1
- Total Internships: 8
- Active Internships: 8
- Total Applications: 9
- Pending Applications: 1

// Recent Activity:
- Recent Users (last 5 registered)
- Recent Applications (last 5 submitted)
```

#### 🎮 Admin Actions Available:
```javascript
// Navigation Menu:
- Users Management → Create, edit, delete users
- Applications → Review all applications
- Internships → Manage all internships  
- Reports → Generate system reports
- Analytics → View system statistics
- Account Requests → Approve new registrations
```

#### 💻 Code Structure:
```javascript
// Data Fetching:
useEffect(() => {
  fetchDashboardData(); // Gets stats from backend
}, []);

// API Call:
const data = await adminAPI.getDashboard();
// Returns: user counts, application counts, recent activity

// Display Components:
- StatCard (shows numbers)
- RecentActivity (shows lists)
- QuickActions (navigation buttons)
```

---

## 🎓 STUDENT DASHBOARD

### 📍 File: `frontend/pages/student/dashboard.js`

#### 🔍 What Student Sees:
```javascript
// My Statistics:
- My Applications: 3
- Pending Applications: 1
- Accepted Applications: 1
- Rejected Applications: 1
- Available Internships: 8

// Recent Activity:
- My Recent Applications
- Application Status Updates
```

#### 🎮 Student Actions Available:
```javascript
// Quick Actions:
- Browse Internships → Find new opportunities
- My Applications → Check application status
- Submit Report → Weekly/final reports
- View Evaluations → See grades/feedback
- Profile → Update personal info
```

#### 💻 Code Structure:
```javascript
// Student-specific data:
const data = await studentAPI.getDashboard();
// Returns: my applications, available internships

// Key Components:
- ApplicationStatusCard (pending, accepted, rejected)
- AvailableInternships (browse button)
- RecentApplications (my applications list)
```

---

## 🏫 SUPERVISOR DASHBOARD

### 📍 File: `frontend/pages/supervisor/dashboard.js`

#### 🔍 What Supervisor Sees:
```javascript
// My Responsibilities:
- Pending Applications: 2 (need my review)
- Supervised Students: 5
- Applications Reviewed: 15
- Evaluations Submitted: 8

// Recent Activity:
- Recent Applications (need review)
- Recent Student Reports
```

#### 🎮 Supervisor Actions Available:
```javascript
// Academic Functions:
- Review Applications → Approve/reject (academic side)
- Supervised Students → Monitor assigned students
- Submit Evaluations → Grade student performance
- View Reports → Read student progress reports
```

#### 💻 Code Structure:
```javascript
// Supervisor-specific data:
const data = await supervisorAPI.getDashboard();
// Returns: pending applications, supervised students

// Key Features:
- PendingApplications (requires action)
- SupervisedStudents (monitoring)
- EvaluationReminders (due evaluations)
```

---

## 🏢 MENTOR DASHBOARD

### 📍 File: `frontend/pages/mentor/dashboard.js`

#### 🔍 What Mentor Sees:
```javascript
// My Company Activities:
- My Internships: 8 (posted by me)
- Pending Applications: 3 (need my review)
- Active Interns: 4
- Applications Reviewed: 12

// Recent Activity:
- Recent Applications (for my internships)
- Recent Intern Reports
```

#### 🎮 Mentor Actions Available:
```javascript
// Company Functions:
- Create Internship → Post new opportunities
- My Internships → Manage posted internships
- Review Applications → Approve/reject (industry side)
- Manage Interns → Monitor accepted students
- Submit Evaluations → Grade intern performance
```

#### 💻 Code Structure:
```javascript
// Mentor-specific data:
const data = await mentorAPI.getDashboard();
// Returns: my internships, applications for my internships

// Key Features:
- MyInternships (posted internships)
- PendingApplications (for my internships)
- ActiveInterns (accepted students)
```

---

## 🔄 DASHBOARD DATA FLOW

### 📊 How Dashboard Gets Data:

```javascript
// 1. Frontend Request:
useEffect(() => {
  fetchDashboardData();
}, []);

// 2. API Call:
const data = await roleAPI.getDashboard();

// 3. Backend Controller:
// AdminController.php → getDashboard()
// StudentController.php → getDashboard()
// SupervisorController.php → getDashboard()
// MentorController.php → getDashboard()

// 4. Database Queries:
// Count applications, users, internships
// Get recent activity
// Calculate statistics

// 5. Return JSON:
{
  "total_applications": 9,
  "pending_applications": 1,
  "recent_activity": [...],
  "statistics": {...}
}

// 6. Frontend Display:
// Update state with data
// Render components with numbers
// Show recent activity lists
```

---

## 🎨 DASHBOARD COMPONENTS

### 📋 Common Components Used:

#### 1. **StatCard Component**
```javascript
// Shows number statistics
<div className="stat-card">
  <h3>Total Users</h3>
  <p className="number">17</p>
</div>
```

#### 2. **RecentActivity Component**
```javascript
// Shows lists of recent items
<div className="recent-activity">
  <h3>Recent Applications</h3>
  {applications.map(app => (
    <div key={app.id}>
      {app.student.name} - {app.internship.title}
    </div>
  ))}
</div>
```

#### 3. **QuickActions Component**
```javascript
// Navigation buttons
<div className="quick-actions">
  <button onClick={() => router.push('/admin/users')}>
    Manage Users
  </button>
</div>
```

---

## 🔐 DASHBOARD SECURITY

### 🛡️ Access Control:

```javascript
// 1. Authentication Check:
useEffect(() => {
  const token = localStorage.getItem('sims_token');
  if (!token) {
    router.push('/login'); // Redirect to login
  }
}, []);

// 2. Role-based Access:
// Each dashboard only accessible by correct role
// Admin → /admin/dashboard
// Student → /student/dashboard
// Supervisor → /supervisor/dashboard
// Mentor → /mentor/dashboard

// 3. API Protection:
// Backend checks user role before returning data
// Only returns data user is authorized to see
```

---

## 📱 DASHBOARD RESPONSIVE DESIGN

### 🎨 CSS Structure:

```css
/* Grid Layout */
.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

/* Stat Cards */
.stat-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

/* Responsive */
@media (max-width: 768px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}
```

---

## 🚀 DASHBOARD PERFORMANCE

### ⚡ Optimization Features:

```javascript
// 1. Data Caching:
// Dashboard data cached for 5 minutes
// Reduces API calls

// 2. Lazy Loading:
// Components load as needed
// Faster initial page load

// 3. Error Handling:
try {
  const data = await API.getDashboard();
} catch (error) {
  setError('Failed to load dashboard');
}

// 4. Loading States:
{loading ? <Spinner /> : <DashboardContent />}
```

---

This explains how each dashboard works, what data it shows, and how the code is structured to provide role-specific functionality.