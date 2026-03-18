# 🚀 GITHUB DEPLOYMENT GUIDE
## How to Deploy SIMS to GitHub - Step by Step

---

## 📋 PREREQUISITES

Before deploying to GitHub, you need:
1. ✅ GitHub account (create at github.com)
2. ✅ Git installed on your computer
3. ✅ Your SIMS project working locally

---

## 🔧 STEP 1: INSTALL GIT (If not installed)

### Check if Git is installed:
```bash
git --version
```

### If not installed, download from:
**https://git-scm.com/download/win**

---

## 🛡️ STEP 2: PREPARE YOUR PROJECT

### ⚠️ IMPORTANT: Protect Sensitive Information

Before uploading to GitHub, you MUST hide sensitive data!

### Create `.gitignore` files:

#### 1. **Root .gitignore** (C:\SIMS\.gitignore)
```
# Ignore sensitive files
.env
*.env
ADMIN_CREDENTIALS.txt

# Ignore node_modules
node_modules/
frontend/node_modules/

# Ignore vendor
sims-backend/vendor/

# Ignore database
*.sqlite
*.sqlite-journal
sims-backend/database/database.sqlite*

# Ignore logs
*.log
sims-backend/storage/logs/

# Ignore cache
sims-backend/bootstrap/cache/*
sims-backend/storage/framework/cache/*
sims-backend/storage/framework/sessions/*
sims-backend/storage/framework/views/*

# Ignore build files
frontend/.next/
frontend/out/

# Ignore OS files
.DS_Store
Thumbs.db
desktop.ini

# Ignore test files
*test*.php
*test*.html
check_*.php
```

#### 2. **Backend .gitignore** (sims-backend/.gitignore)
```
/node_modules
/public/hot
/public/storage
/storage/*.key
/vendor
.env
.env.backup
.phpunit.result.cache
Homestead.json
Homestead.yaml
npm-debug.log
yarn-error.log
/.idea
/.vscode
database/database.sqlite*
```

#### 3. **Frontend .gitignore** (frontend/.gitignore)
```
# Dependencies
/node_modules
/.pnp
.pnp.js

# Testing
/coverage

# Next.js
/.next/
/out/

# Production
/build

# Misc
.DS_Store
*.pem

# Debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Local env files
.env*.local
.env

# Vercel
.vercel
```

---

## 🔐 STEP 3: CREATE ENVIRONMENT EXAMPLE FILES

### Create `.env.example` files (WITHOUT sensitive data):

#### **sims-backend/.env.example**
```env
APP_NAME=SIMS
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://localhost

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=your_database_name
DB_USERNAME=your_username
DB_PASSWORD=your_password

MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your_email@gmail.com
MAIL_PASSWORD=your_app_password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=your_email@gmail.com
MAIL_FROM_NAME="${APP_NAME}"
```

#### **frontend/.env.example**
```env
NEXT_PUBLIC_API_BASE=http://localhost:8000
```

---

## 📝 STEP 4: CREATE README.md

Create a README.md file in your root directory:

```markdown
# 🎓 SIMS - Student Internship Management System

A comprehensive web-based system for managing student internships, connecting students, university supervisors, and company mentors.

## 🌟 Features

- **Student Portal**: Browse and apply for internships
- **Supervisor Dashboard**: Review applications (academic side)
- **Mentor Dashboard**: Post internships and manage interns
- **Admin Panel**: Complete system management
- **Real-time Notifications**: Stay updated on application status
- **Report System**: Track student progress
- **Evaluation System**: Grade student performance

## 🛠️ Tech Stack

- **Backend**: Laravel 11 (PHP)
- **Frontend**: Next.js 14 (React)
- **Database**: MySQL
- **Authentication**: Laravel Sanctum

## 📦 Installation

### Prerequisites
- PHP 8.1+
- Node.js 18+
- MySQL 8.0+
- Composer
- npm

### Backend Setup

1. Clone the repository
```bash
git clone https://github.com/yourusername/sims.git
cd sims/sims-backend
```

2. Install dependencies
```bash
composer install
```

3. Configure environment
```bash
cp .env.example .env
php artisan key:generate
```

4. Update .env with your database credentials

5. Run migrations
```bash
php artisan migrate
```

6. Start backend server
```bash
php artisan serve
```

### Frontend Setup

1. Navigate to frontend
```bash
cd ../frontend
```

2. Install dependencies
```bash
npm install
```

3. Configure environment
```bash
cp .env.example .env.local
```

4. Start frontend server
```bash
npm run dev
```

## 🚀 Usage

1. Access the application at `http://localhost:3000`
2. Default admin credentials:
   - Email: admin@example.com
   - Password: admin123

## 📚 Documentation

- [Complete System Guide](COMPLETE_SYSTEM_GUIDE.md)
- [Dashboard Explanation](DASHBOARD_DETAILED_EXPLANATION.md)

## 👥 User Roles

- **Admin**: System management
- **Student**: Apply for internships
- **Supervisor**: Academic oversight
- **Mentor**: Company representative

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

Your Name - Your University

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
```

---

## 🎯 STEP 5: INITIALIZE GIT REPOSITORY

Open Command Prompt in your SIMS folder:

```bash
cd C:\SIMS
```

### Initialize Git:
```bash
git init
```

### Add all files:
```bash
git add .
```

### Create first commit:
```bash
git commit -m "Initial commit: SIMS - Student Internship Management System"
```

---

## 🌐 STEP 6: CREATE GITHUB REPOSITORY

### On GitHub.com:

1. **Login to GitHub**
2. **Click "+" icon** (top right) → "New repository"
3. **Repository name**: `sims` or `student-internship-management`
4. **Description**: "Student Internship Management System"
5. **Visibility**: Choose Public or Private
6. **DO NOT** initialize with README (you already have one)
7. **Click "Create repository"**

---

## 🔗 STEP 7: CONNECT LOCAL TO GITHUB

GitHub will show you commands. Use these:

```bash
# Add remote repository
git remote add origin https://github.com/yourusername/sims.git

# Verify remote
git remote -v

# Push to GitHub
git branch -M main
git push -u origin main
```

**Replace `yourusername` with your actual GitHub username!**

---

## ✅ STEP 8: VERIFY UPLOAD

1. **Refresh your GitHub repository page**
2. **You should see all your files**
3. **Check that sensitive files are NOT uploaded:**
   - ❌ .env files should NOT be visible
   - ❌ ADMIN_CREDENTIALS.txt should NOT be visible
   - ❌ node_modules/ should NOT be visible
   - ✅ .env.example should be visible
   - ✅ README.md should be visible

---

## 🔄 STEP 9: FUTURE UPDATES

### When you make changes:

```bash
# Check what changed
git status

# Add changes
git add .

# Commit with message
git commit -m "Description of changes"

# Push to GitHub
git push
```

---

## 🚨 IMPORTANT SECURITY NOTES

### ⚠️ NEVER UPLOAD THESE FILES:
- ❌ `.env` files (contain passwords)
- ❌ `ADMIN_CREDENTIALS.txt` (contains admin password)
- ❌ Database files (`.sqlite`)
- ❌ `node_modules/` (too large, can be reinstalled)
- ❌ `vendor/` (too large, can be reinstalled)

### ✅ ALWAYS UPLOAD THESE:
- ✅ `.env.example` (template without passwords)
- ✅ `README.md` (documentation)
- ✅ Source code files
- ✅ Configuration files (without secrets)

---

## 📱 STEP 10: SHARE YOUR PROJECT

### Your GitHub repository URL will be:
```
https://github.com/yourusername/sims
```

### Share this link with:
- Your professor
- Team members
- Portfolio viewers
- Potential employers

---

## 🎓 BONUS: ADD PROJECT TO PORTFOLIO

### Update your GitHub profile:
1. Go to your profile
2. Click "Edit profile"
3. Add project link
4. Pin repository to profile

### Add project description:
- "Full-stack internship management system"
- "Built with Laravel & Next.js"
- "Role-based access control"
- "Real-time notifications"

---

## 🔧 TROUBLESHOOTING

### Problem: "Permission denied"
**Solution**: Check your GitHub credentials

### Problem: "Large files rejected"
**Solution**: Make sure .gitignore is working

### Problem: ".env file uploaded"
**Solution**: 
```bash
git rm --cached .env
git commit -m "Remove .env file"
git push
```

### Problem: "Too many files"
**Solution**: Check .gitignore includes node_modules/

---

## 📞 NEED HELP?

- GitHub Docs: https://docs.github.com
- Git Tutorial: https://git-scm.com/docs/gittutorial
- Stack Overflow: https://stackoverflow.com

---

**Your project is now on GitHub! 🎉**

Anyone can now:
- View your code
- Clone your project
- Contribute to development
- See your work in your portfolio