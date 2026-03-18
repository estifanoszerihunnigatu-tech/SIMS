<?php

namespace App\Http\Controllers;

use App\Models\Student;
use App\Models\Internship;
use App\Models\Application;
use App\Models\Report;
use App\Models\Evaluation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class StudentController extends Controller
{
    // Get student profile
    public function getProfile()
    {
        $user = Auth::user();
        $student = Student::where('user_id', $user->id)->first();
        
        if (!$student) {
            return response()->json(['message' => 'Student profile not found'], 404);
        }
        
        // Add user data to student profile
        $studentData = $student->toArray();
        $studentData['user'] = $user->toArray();
        
        return response()->json($studentData);
    }

    // Update student profile
    public function updateProfile(Request $request)
    {
        $user = Auth::user();
        
        $validator = Validator::make($request->all(), [
            'student_id' => 'sometimes|string|unique:students,student_id,' . $user->id . ',user_id',
            'major' => 'sometimes|string|max:255',
            'year' => 'sometimes|integer|min:1|max:6',
            'gpa' => 'sometimes|numeric|min:0|max:4',
            'skills' => 'sometimes|array',
            'department' => 'sometimes|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $student = Student::updateOrCreate(
            ['user_id' => $user->id],
            $request->only(['student_id', 'major', 'year', 'gpa', 'skills', 'department'])
        );

        return response()->json(['message' => 'Profile updated successfully', 'student' => $student]);
    }

    // Browse internships
    public function browseInternships(Request $request)
    {
        $query = Internship::with('mentor')->available();

        // Search by title or company
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('company_name', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Filter by location
        if ($request->has('location')) {
            $query->where('location', 'like', "%{$request->location}%");
        }

        // Filter by duration
        if ($request->has('duration')) {
            $query->where('duration', $request->duration);
        }

        $internships = $query->orderBy('created_at', 'desc')->paginate(10);
        
        return response()->json($internships);
    }

    // Get internship details
    public function getInternshipDetails($id)
    {
        $internship = Internship::with('mentor')->find($id);
        
        if (!$internship) {
            return response()->json(['message' => 'Internship not found'], 404);
        }
        
        return response()->json($internship);
    }

    // Submit application
    public function submitApplication(Request $request)
    {
        $user = Auth::user();
        
        $validator = Validator::make($request->all(), [
            'internship_id' => 'required|exists:internships,id',
            'cover_letter' => 'required|string',
            'resume_url' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        // Check if already applied
        $existing = Application::where('student_id', $user->id)
            ->where('internship_id', $request->internship_id)
            ->first();
            
        if ($existing) {
            return response()->json(['message' => 'You have already applied to this internship'], 400);
        }

        $application = Application::create([
            'internship_id' => $request->internship_id,
            'student_id' => $user->id,
            'cover_letter' => $request->cover_letter,
            'resume_url' => $request->resume_url,
            'status' => 'submitted',
            'submitted_at' => now(),
        ]);

        // Load internship details
        $application->load('internship');
        
        // Send notification to supervisor (all supervisors get notified)
        $supervisors = \App\Models\User::where('role', 'supervisor')->get();
        foreach ($supervisors as $supervisor) {
            \App\Models\Notification::create([
                'user_id' => $supervisor->id,
                'title' => 'New Application Submitted',
                'message' => "{$user->name} has applied for {$application->internship->title}",
                'type' => 'application',
                'read' => false,
            ]);
        }
        
        // Send notification to mentor (internship owner)
        if ($application->internship->posted_by) {
            \App\Models\Notification::create([
                'user_id' => $application->internship->posted_by,
                'title' => 'New Application for Your Internship',
                'message' => "{$user->name} has applied for {$application->internship->title}",
                'type' => 'application',
                'read' => false,
            ]);
        }

        return response()->json([
            'message' => 'Application submitted successfully',
            'application' => $application->load('internship')
        ], 201);
    }

    // Get my applications
    public function getMyApplications()
    {
        $user = Auth::user();
        
        $applications = Application::where('student_id', $user->id)
            ->with(['internship', 'evaluations'])
            ->orderBy('created_at', 'desc')
            ->get();
        
        return response()->json($applications);
    }

    // Get application details
    public function getApplicationDetails($id)
    {
        $user = Auth::user();
        
        $application = Application::where('id', $id)
            ->where('student_id', $user->id)
            ->with(['internship', 'reports', 'evaluations.evaluator'])
            ->first();
        
        if (!$application) {
            return response()->json(['message' => 'Application not found'], 404);
        }
        
        return response()->json($application);
    }

    // Submit report
    public function submitReport(Request $request)
    {
        $user = Auth::user();
        
        $validator = Validator::make($request->all(), [
            'application_id' => 'required|exists:applications,id',
            'type' => 'required|in:weekly,final',
            'content' => 'required|string',
            'file_path' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        // Verify application belongs to student
        $application = Application::where('id', $request->application_id)
            ->where('student_id', $user->id)
            ->first();
            
        if (!$application) {
            return response()->json(['message' => 'Application not found'], 404);
        }

        $report = Report::create([
            'application_id' => $request->application_id,
            'type' => $request->type,
            'content' => $request->content,
            'file_path' => $request->file_path,
            'submitted_at' => now(),
        ]);

        // Load application with internship
        $application->load('internship');

        // Send notification to all supervisors
        $supervisors = \App\Models\User::where('role', 'supervisor')->get();
        foreach ($supervisors as $supervisor) {
            \App\Models\Notification::create([
                'user_id' => $supervisor->id,
                'title' => 'New Report Submitted',
                'message' => "{$user->name} submitted a {$request->type} report for {$application->internship->title}",
                'type' => 'report',
                'read' => false,
            ]);
        }

        // Send notification to mentor (internship owner)
        if ($application->internship && $application->internship->posted_by) {
            \App\Models\Notification::create([
                'user_id' => $application->internship->posted_by,
                'title' => 'New Report from Intern',
                'message' => "{$user->name} submitted a {$request->type} report for {$application->internship->title}",
                'type' => 'report',
                'read' => false,
            ]);
        }

        return response()->json([
            'message' => 'Report submitted successfully',
            'report' => $report
        ], 201);
    }

    // Get my reports
    public function getMyReports()
    {
        $user = Auth::user();
        
        $reports = Report::whereHas('application', function($query) use ($user) {
            $query->where('student_id', $user->id);
        })->with('application.internship')->orderBy('created_at', 'desc')->get();
        
        return response()->json($reports);
    }

    // Get my evaluations
    public function getMyEvaluations()
    {
        $user = Auth::user();
        
        $evaluations = Evaluation::whereHas('application', function($query) use ($user) {
            $query->where('student_id', $user->id);
        })->with(['application.internship', 'evaluator'])->get();
        
        return response()->json($evaluations);
    }

    // Get dashboard data
    public function getDashboard()
    {
        $user = Auth::user();
        
        $totalApplications = Application::where('student_id', $user->id)->count();
        $pendingApplications = Application::where('student_id', $user->id)
            ->whereIn('status', ['submitted', 'under_academic_review', 'under_industry_review'])
            ->count();
        $acceptedApplications = Application::where('student_id', $user->id)
            ->where('status', 'accepted')
            ->count();
        $rejectedApplications = Application::where('student_id', $user->id)
            ->where('status', 'rejected')
            ->count();
        
        $recentApplications = Application::where('student_id', $user->id)
            ->with('internship')
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();
        
        $availableInternships = Internship::available()->count();
        
        return response()->json([
            'total_applications' => $totalApplications,
            'pending_applications' => $pendingApplications,
            'accepted_applications' => $acceptedApplications,
            'rejected_applications' => $rejectedApplications,
            'recent_applications' => $recentApplications,
            'available_internships' => $availableInternships,
        ]);
    }
}
