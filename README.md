# 🎓 SIMS - Student Internship Management System

A comprehensive web-based system for managing student internships, connecting students, university supervisors, and company mentors.

## 🌟 Features

- **Student Portal**: Browse and apply for internships, submit progress reports
- **Supervisor Dashboard**: Review applications from academic perspective, evaluate students
- **Mentor Dashboard**: Post internship opportunities, manage company interns
- **Admin Panel**: Complete system management, user oversight, analytics
- **Real-time Notifications**: Stay updated on application status and system events
- **Report System**: Track student progress with weekly and final reports
- **Evaluation System**: Comprehensive student performance grading
- **Application Workflow**: Two-stage approval (academic + industry)

## 🛠️ Tech Stack

- **Backend**: Laravel 11 (PHP 8.1+)
- **Frontend**: Next.js 14 (React 18)
- **Database**: MySQL 8.0
- **Authentication**: Laravel Sanctum (Token-based)
- **Styling**: CSS-in-JS (styled-jsx)

## 📦 Installation

### Prerequisites
- PHP 8.1 or higher
- Node.js 18 or higher
- MySQL 8.0 or higher
- Composer
- npm or yarn

### Backend Setup

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/sims.git
cd sims/sims-backend
```

2. **Install PHP dependencies**
```bash
composer install
```

3. **Configure environment**
```bash
cp .env.example .env
php artisan key:generate
```

4. **Update .env file with your database credentials**
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=sims_db
DB_USERNAME=root
DB_PASSWORD=your_password
```

5. **Run database migrations**
```bash
php artisan migrate
```

6. **Seed database (optional)**
```bash
php artisan db:seed
```

7. **Start backend server**
```bash
php artisan serve
```
Backend will run on: http://localhost:8000

### Frontend Setup

1. **Navigate to frontend directory**
```bash
cd ../frontend
```

2. **Install Node dependencies**
```bash
npm install
```

3. **Configure environment**
```bash
cp .env.example .env.local
```

4. **Update .env.local**
```env
NEXT_PUBLIC_API_BASE=http://localhost:8000
```

5. **Start frontend development server**
```bash
npm run dev
```
Frontend will run on: http://localhost:3000

## 🚀 Usage

1. Access the application at `http://localhost:3000`
2. Register a new account or use default admin credentials
3. Navigate based on your role (Student, Supervisor, Mentor, Admin)

## 👥 User Roles

### 🔑 Admin
- Manage all users (create, edit, delete)
- Oversee all applications
- Generate system reports and analytics
- Approve account requests
- Override application decisions

### 🎓 Student
- Browse available internships
- Submit internship applications
- Upload progress reports
- View evaluations and feedback
- Track application status

### 🏫 Supervisor (University)
- Review student applications (academic requirements)
- Monitor supervised students
- Submit academic evaluations
- View student progress reports
- Approve/reject applications from academic perspective

### 🏢 Mentor (Company)
- Post internship opportunities
- Review applications (company fit)
- Manage accepted interns
- Submit industry evaluations
- Approve/reject applications from industry perspective

## 📊 Application Workflow

```
Student applies → Supervisor reviews → Mentor reviews → Accepted/Rejected
                                                      ↓
                                            Admin can override
```

## 📚 Documentation

- [Complete System Guide](COMPLETE_SYSTEM_GUIDE.md) - Full system architecture
- [Dashboard Explanation](DASHBOARD_DETAILED_EXPLANATION.md) - Dashboard details
- [GitHub Deployment Guide](GITHUB_DEPLOYMENT_GUIDE.md) - Deployment instructions

## 🗄️ Database Schema

Main tables:
- `users` - All system users
- `students` - Student profiles
- `university_supervisors` - Supervisor profiles
- `company_mentors` - Mentor profiles
- `internships` - Internship postings
- `applications` - Student applications
- `reports` - Progress reports
- `evaluations` - Performance evaluations
- `notifications` - System notifications

## 🔐 Security Features

- Token-based authentication (Laravel Sanctum)
- Role-based access control (RBAC)
- Password hashing (bcrypt)
- CSRF protection
- SQL injection prevention
- XSS protection

## 🎨 Key Features

- ✅ Responsive design (mobile-friendly)
- ✅ Real-time notifications
- ✅ File upload support
- ✅ Email notifications
- ✅ Advanced search and filtering
- ✅ Data export capabilities
- ✅ Comprehensive analytics
- ✅ Audit trail

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

Developed as a university project for internship management.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 📞 Support

For support, email your-email@example.com or open an issue on GitHub.

## 🙏 Acknowledgments

- Laravel Framework
- Next.js Framework
- React Community
- Open Source Contributors

---

**Made with ❤️ for better internship management**
