<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\Student;
use App\Models\UniversitySupervisor;
use App\Models\CompanyMentor;
use App\Models\Internship;
use App\Models\Application;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create Admin
        $admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);

        // Create Student
        $studentUser = User::create([
            'name' => 'John Student',
            'email' => 'student@example.com',
            'password' => Hash::make('password'),
            'role' => 'student',
        ]);

        $student = Student::create([
            'user_id' => $studentUser->id,
            'student_id' => 'STU000001',
            'department' => 'Computer Science',
            'gpa' => 3.5,
            'skills' => json_encode(['PHP', 'Laravel', 'JavaScript', 'React']),
        ]);

        // Create Supervisor
        $supervisorUser = User::create([
            'name' => 'Dr. Jane Supervisor',
            'email' => 'supervisor@example.com',
            'password' => Hash::make('password'),
            'role' => 'supervisor',
        ]);

        $supervisor = UniversitySupervisor::create([
            'user_id' => $supervisorUser->id,
            'supervisor_id' => 'SUP000001',
            'department' => 'Computer Science',
        ]);

        // Create Mentor
        $mentorUser = User::create([
            'name' => 'Mike Mentor',
            'email' => 'mentor@example.com',
            'password' => Hash::make('password'),
            'role' => 'mentor',
        ]);

        $mentor = CompanyMentor::create([
            'user_id' => $mentorUser->id,
            'mentor_id' => 'MEN000001',
            'company_name' => 'Tech Solutions Inc',
            'company_address' => '123 Tech Street, Silicon Valley',
        ]);

        // ===== ADD PREVIOUSLY REGISTERED USERS =====
        
        // Aster Dagne (Student)
        $asterUser = User::create([
            'name' => 'Aster Dagne',
            'email' => 'asterdagne@gmail.com',
            'password' => Hash::make('aster2334'),
            'role' => 'student',
        ]);

        Student::create([
            'user_id' => $asterUser->id,
            'student_id' => 'STU' . str_pad($asterUser->id, 6, '0', STR_PAD_LEFT),
            'department' => 'Computer Science',
            'gpa' => 3.0,
            'skills' => json_encode(['Programming', 'Web Development']),
        ]);

        // Estifanos Zerhun (Admin)
        User::create([
            'name' => 'Estifanos Zerhun',
            'email' => 'estifanoszerhun@gmail.com',
            'password' => Hash::make('es23t/23'),
            'role' => 'admin',
        ]);

        // Gelano Tesfaye (Mentor)
        $gelanoUser = User::create([
            'name' => 'Gelano Tesfaye',
            'email' => 'gelanotesfaye@gmail.com',
            'password' => Hash::make('gelano2334'),
            'role' => 'mentor',
        ]);

        CompanyMentor::create([
            'user_id' => $gelanoUser->id,
            'mentor_id' => 'MEN' . str_pad($gelanoUser->id, 6, '0', STR_PAD_LEFT),
            'company_name' => 'Tech Company',
            'company_address' => 'Addis Ababa, Ethiopia',
        ]);

        // Million (Supervisor) - Need email and password
        // Uncomment and fill in when you provide the details
        // $millionUser = User::create([
        //     'name' => 'Million',
        //     'email' => 'million@gmail.com', // CHANGE THIS
        //     'password' => Hash::make('million123'), // CHANGE THIS
        //     'role' => 'supervisor',
        // ]);
        // 
        // UniversitySupervisor::create([
        //     'user_id' => $millionUser->id,
        //     'supervisor_id' => 'SUP' . str_pad($millionUser->id, 6, '0', STR_PAD_LEFT),
        //     'department' => 'Computer Science',
        // ]);

        // Abebe Bekele (Mentor)
        $abebeUser = User::create([
            'name' => 'Abebe Bekele',
            'email' => 'abebebekele@gmail.com',
            'password' => Hash::make('abebe123'),
            'role' => 'mentor',
        ]);

        CompanyMentor::create([
            'user_id' => $abebeUser->id,
            'mentor_id' => 'MEN' . str_pad($abebeUser->id, 6, '0', STR_PAD_LEFT),
            'company_name' => 'Tech Company',
            'company_address' => 'Addis Ababa, Ethiopia',
        ]);

        // Ayele Bekele (Admin)
        User::create([
            'name' => 'Ayele Bekele',
            'email' => 'ayelebekele@gmail.com',
            'password' => Hash::make('ayele123'),
            'role' => 'admin',
        ]);

        // Galano Tesfaye (Mentor) - Different from Gelano above
        $galanoUser = User::create([
            'name' => 'Galano Tesfaye',
            'email' => 'galanotesfaye@gmail.com',
            'password' => Hash::make('galano123'),
            'role' => 'mentor',
        ]);

        CompanyMentor::create([
            'user_id' => $galanoUser->id,
            'mentor_id' => 'MEN' . str_pad($galanoUser->id, 6, '0', STR_PAD_LEFT),
            'company_name' => 'Software Solutions',
            'company_address' => 'Addis Ababa, Ethiopia',
        ]);

        // ===== END PREVIOUSLY REGISTERED USERS =====

        // Create Sample Internships
        $internship1 = Internship::create([
            'title' => 'Full Stack Developer Intern',
            'description' => 'Work on exciting web applications using Laravel and React. You will be part of our development team and work on real projects.',
            'requirements' => 'Knowledge of PHP, Laravel, JavaScript, React. Good communication skills.',
            'company_name' => 'Tech Solutions Inc',
            'posted_by' => $mentorUser->id,
            'deadline' => now()->addDays(30),
            'duration' => '3 months',
            'location' => 'Remote',
            'status' => 'active',
        ]);

        $internship2 = Internship::create([
            'title' => 'Frontend Developer Intern',
            'description' => 'Build modern user interfaces with React and Next.js. Work with our design team to create beautiful UIs.',
            'requirements' => 'JavaScript, React, Next.js, CSS. Eye for design.',
            'company_name' => 'Tech Solutions Inc',
            'posted_by' => $mentorUser->id,
            'deadline' => now()->addDays(45),
            'duration' => '2 months',
            'location' => 'Hybrid',
            'status' => 'active',
        ]);

        $internship3 = Internship::create([
            'title' => 'Backend Developer Intern',
            'description' => 'Develop RESTful APIs and database systems. Learn about scalable backend architecture.',
            'requirements' => 'PHP, Laravel, MySQL, API Development. Problem-solving skills.',
            'company_name' => 'Tech Solutions Inc',
            'posted_by' => $mentorUser->id,
            'deadline' => now()->addDays(60),
            'duration' => '4 months',
            'location' => 'On-site',
            'status' => 'active',
        ]);

        // Create a sample application that's already approved
        $application = Application::create([
            'internship_id' => $internship1->id,
            'student_id' => $studentUser->id,
            'status' => 'accepted',
            'cover_letter' => 'I am very interested in this internship opportunity. I have experience with Laravel and React, and I am eager to learn more and contribute to your team.',
            'resume_url' => 'https://example.com/resume.pdf',
        ]);

        // Create sample notifications
        \App\Models\Notification::create([
            'user_id' => $studentUser->id,
            'title' => 'Application Accepted',
            'message' => 'Your application for Full Stack Developer Intern has been accepted! Please check your email for next steps.',
            'type' => 'application_status',
            'read' => false,
        ]);

        \App\Models\Notification::create([
            'user_id' => $studentUser->id,
            'title' => 'Welcome to SIMS',
            'message' => 'Welcome to the Student Internship Management System. Start by browsing available internships!',
            'type' => 'system',
            'read' => false,
        ]);

        \App\Models\Notification::create([
            'user_id' => $supervisorUser->id,
            'title' => 'New Application to Review',
            'message' => 'A new internship application requires your review.',
            'type' => 'application_review',
            'read' => false,
        ]);

        \App\Models\Notification::create([
            'user_id' => $mentorUser->id,
            'title' => 'New Applicant',
            'message' => 'John Student has applied for your Full Stack Developer Intern position.',
            'type' => 'new_application',
            'read' => false,
        ]);
    }
}
