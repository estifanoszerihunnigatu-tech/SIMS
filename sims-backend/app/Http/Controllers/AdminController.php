<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Student;
use App\Models\UniversitySupervisor;
use App\Models\CompanyMentor;
use App\Models\Internship;
use App\Models\Application;
use App\Models\Evaluation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AdminController extends Controller
{
    // Get all users
    public function getUsers(Request $request)
    {
        $query = User::query();

        // Filter by role
        if ($request->has('role')) {
            $query->where('role', $request->role);
        }

        // Search by name or email
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $users = $query->orderBy('created_at', 'desc')->paginate(20);
        
        return response()->json($users);
    }

    // Create user
    public function createUser(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'role' => 'required|in:student,supervisor,mentor,admin',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role,
        ]);

        // Create role-specific profile
        switch ($request->role) {
            case 'student':
                Student::create([
                    'user_id' => $user->id,
                    'student_id' => 'STU' . str_pad($user->id, 6, '0', STR_PAD_LEFT),
                ]);
                break;
            case 'supervisor':
                UniversitySupervisor::create([
                    'user_id' => $user->id,
                    'supervisor_id' => 'SUP' . str_pad($user->id, 6, '0', STR_PAD_LEFT),
                    'department' => $request->department ?? 'General',
                ]);
                break;
            case 'mentor':
                CompanyMentor::create([
                    'user_id' => $user->id,
                    'mentor_id' => 'MEN' . str_pad($user->id, 6, '0', STR_PAD_LEFT),
                    'company_name' => $request->company_name ?? 'Unknown Company',
                ]);
                break;
        }

        return response()->json([
            'message' => 'User created successfully',
            'user' => $user
        ], 201);
    }

    // Get user details
    public function getUserDetails($id)
    {
        $user = User::with(['student', 'supervisor', 'mentor'])->find($id);
        
        if (!$user) {
            return response()->json(['message' => 'User not found'], 404);
        }
        
        return response()->json($user);
    }

    // Update user
    public function updateUser(Request $request, $id)
    {
        $user = User::find($id);
        
        if (!$user) {
            return response()->json(['message' => 'User not found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|string|max:255',
            'email' => 'sometimes|email|unique:users,email,' . $id,
            'password' => 'sometimes|string|min:6',
            'role' => 'sometimes|in:student,supervisor,mentor,admin',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $data = $request->only(['name', 'email', 'role']);
        
        if ($request->has('password')) {
            $data['password'] = Hash::make($request->password);
        }

        $user->update($data);

        return response()->json([
            'message' => 'User updated successfully',
            'user' => $user
        ]);
    }

    // Delete user
    public function deleteUser($id)
    {
        $user = User::find($id);
        
        if (!$user) {
            return response()->json(['message' => 'User not found'], 404);
        }

        // Prevent deleting yourself
        if ($user->id === auth()->id()) {
            return response()->json(['message' => 'You cannot delete your own account'], 400);
        }

        $user->delete();

        return response()->json(['message' => 'User deleted successfully']);
    }

    // Get all internships
    public function getInternships(Request $request)
    {
        $query = Internship::with('mentor');

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $internships = $query->orderBy('created_at', 'desc')->paginate(20);
        
        return response()->json($internships);
    }

    // Manage internship (approve/archive)
    public function manageInternship(Request $request, $id)
    {
        $internship = Internship::find($id);
        
        if (!$internship) {
            return response()->json(['message' => 'Internship not found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:draft,active,closed,archived',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $internship->update(['status' => $request->status]);

        return response()->json([
            'message' => 'Internship status updated successfully',
            'internship' => $internship
        ]);
    }

    // Manage application (approve/reject/pend)
    public function manageApplication(Request $request, $id)
    {
        $application = Application::find($id);
        
        if (!$application) {
            return response()->json(['message' => 'Application not found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'status' => 'required|in:submitted,accepted,rejected,under_academic_review,under_industry_review',
            'admin_comments' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $updateData = ['status' => $request->status];
        
        if ($request->has('admin_comments')) {
            $updateData['admin_comments'] = $request->admin_comments;
        }

        $application->update($updateData);

        return response()->json([
            'message' => 'Application status updated successfully',
            'application' => $application
        ]);
    }

    // Get all applications
    public function getApplications(Request $request)
    {
        $query = Application::with(['student', 'internship']);

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $applications = $query->orderBy('created_at', 'desc')->paginate(20);
        
        return response()->json($applications);
    }

    // Generate reports
    public function generateReports(Request $request)
    {
        $type = $request->get('type', 'overview');

        switch ($type) {
            case 'overview':
                return $this->getOverviewReport();
            case 'applications':
                return $this->getApplicationsReport();
            case 'internships':
                return $this->getInternshipsReport();
            case 'users':
                return $this->getUsersReport();
            default:
                return response()->json(['message' => 'Invalid report type'], 400);
        }
    }

    private function getOverviewReport()
    {
        return response()->json([
            'total_users' => User::count(),
            'total_students' => User::where('role', 'student')->count(),
            'total_supervisors' => User::where('role', 'supervisor')->count(),
            'total_mentors' => User::where('role', 'mentor')->count(),
            'total_internships' => Internship::count(),
            'active_internships' => Internship::where('status', 'active')->count(),
            'total_applications' => Application::count(),
            'pending_applications' => Application::whereIn('status', ['submitted', 'under_academic_review', 'under_industry_review'])->count(),
            'accepted_applications' => Application::where('status', 'accepted')->count(),
            'rejected_applications' => Application::where('status', 'rejected')->count(),
        ]);
    }

    private function getApplicationsReport()
    {
        $applications = Application::selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->get();

        $byMonth = Application::selectRaw("DATE_FORMAT(created_at, '%Y-%m') as month, COUNT(*) as count")
            ->groupBy('month')
            ->orderBy('month', 'desc')
            ->limit(12)
            ->get();

        return response()->json([
            'by_status' => $applications,
            'by_month' => $byMonth,
        ]);
    }

    private function getInternshipsReport()
    {
        $internships = Internship::selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->get();

        $byMonth = Internship::selectRaw("DATE_FORMAT(created_at, '%Y-%m') as month, COUNT(*) as count")
            ->groupBy('month')
            ->orderBy('month', 'desc')
            ->limit(12)
            ->get();

        return response()->json([
            'by_status' => $internships,
            'by_month' => $byMonth,
        ]);
    }

    private function getUsersReport()
    {
        $users = User::selectRaw('role, COUNT(*) as count')
            ->groupBy('role')
            ->get();

        $byMonth = User::selectRaw("DATE_FORMAT(created_at, '%Y-%m') as month, COUNT(*) as count")
            ->groupBy('month')
            ->orderBy('month', 'desc')
            ->limit(12)
            ->get();

        return response()->json([
            'by_role' => $users,
            'by_month' => $byMonth,
        ]);
    }

    // Get analytics
    public function getAnalytics()
    {
        $totalUsers = User::count();
        $totalInternships = Internship::count();
        $totalApplications = Application::count();
        $totalEvaluations = Evaluation::count();

        $usersByRole = User::selectRaw('role, COUNT(*) as count')
            ->groupBy('role')
            ->get();

        $applicationsByStatus = Application::selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->get();

        $internshipsByStatus = Internship::selectRaw('status, COUNT(*) as count')
            ->groupBy('status')
            ->get();

        $recentActivity = [
            'recent_users' => User::orderBy('created_at', 'desc')->limit(5)->get(),
            'recent_applications' => Application::with(['student', 'internship'])
                ->orderBy('created_at', 'desc')->limit(5)->get(),
            'recent_internships' => Internship::with('mentor')
                ->orderBy('created_at', 'desc')->limit(5)->get(),
        ];

        return response()->json([
            'totals' => [
                'users' => $totalUsers,
                'internships' => $totalInternships,
                'applications' => $totalApplications,
                'evaluations' => $totalEvaluations,
            ],
            'users_by_role' => $usersByRole,
            'applications_by_status' => $applicationsByStatus,
            'internships_by_status' => $internshipsByStatus,
            'recent_activity' => $recentActivity,
        ]);
    }

    // Get system logs (placeholder)
    public function getLogs()
    {
        // This would typically read from a log file or database table
        // For now, return recent activity
        $logs = [
            ['timestamp' => now(), 'level' => 'info', 'message' => 'System running normally'],
            ['timestamp' => now()->subHours(1), 'level' => 'info', 'message' => 'Database backup completed'],
            ['timestamp' => now()->subHours(2), 'level' => 'warning', 'message' => 'High memory usage detected'],
        ];

        return response()->json($logs);
    }

    // Get dashboard data
    public function getDashboard()
    {
        $totalUsers = User::count();
        $totalStudents = User::where('role', 'student')->count();
        $totalSupervisors = User::where('role', 'supervisor')->count();
        $totalMentors = User::where('role', 'mentor')->count();
        $totalAdmins = User::where('role', 'admin')->count();

        $totalInternships = Internship::count();
        $activeInternships = Internship::where('status', 'active')->count();

        $totalApplications = Application::count();
        $pendingApplications = Application::whereIn('status', ['submitted', 'under_academic_review', 'under_industry_review'])->count();
        $acceptedApplications = Application::where('status', 'accepted')->count();

        // Account request statistics
        $pendingAccountRequests = \App\Models\AccountRequest::where('status', 'pending')->count();
        $totalAccountRequests = \App\Models\AccountRequest::count();

        $recentUsers = User::orderBy('created_at', 'desc')->limit(5)->get();
        $recentApplications = Application::with(['student', 'internship'])
            ->orderBy('created_at', 'desc')->limit(5)->get();

        return response()->json([
            'total_users' => $totalUsers,
            'total_students' => $totalStudents,
            'total_supervisors' => $totalSupervisors,
            'total_mentors' => $totalMentors,
            'total_admins' => $totalAdmins,
            'total_internships' => $totalInternships,
            'active_internships' => $activeInternships,
            'total_applications' => $totalApplications,
            'pending_applications' => $pendingApplications,
            'accepted_applications' => $acceptedApplications,
            'pending_account_requests' => $pendingAccountRequests,
            'total_account_requests' => $totalAccountRequests,
            'recent_users' => $recentUsers,
            'recent_applications' => $recentApplications,
        ]);
    }
}
