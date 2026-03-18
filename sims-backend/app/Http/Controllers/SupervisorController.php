<?php

namespace App\Http\Controllers;

use App\Models\UniversitySupervisor;
use App\Models\Application;
use App\Models\Evaluation;
use App\Models\Student;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class SupervisorController extends Controller
{
    // Get supervisor profile
    public function getProfile()
    {
        $user = Auth::user();
        $supervisor = UniversitySupervisor::where('user_id', $user->id)->first();
        
        if (!$supervisor) {
            return response()->json(['message' => 'Supervisor profile not found'], 404);
        }
        
        // Add user data to supervisor profile
        $supervisorData = $supervisor->toArray();
        $supervisorData['user'] = $user->toArray();
        
        return response()->json($supervisorData);
    }

    // Update supervisor profile
    public function updateProfile(Request $request)
    {
        $user = Auth::user();
        
        $validator = Validator::make($request->all(), [
            'supervisor_id' => 'sometimes|string|unique:university_supervisors,supervisor_id,' . $user->id . ',user_id',
            'department' => 'sometimes|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $supervisor = UniversitySupervisor::updateOrCreate(
            ['user_id' => $user->id],
            $request->only(['supervisor_id', 'department'])
        );

        return response()->json(['message' => 'Profile updated successfully', 'supervisor' => $supervisor]);
    }

    // Get all applications (for supervisor to review)
    public function getPendingApplications()
    {
        $applications = Application::with(['student', 'internship'])
            ->orderBy('created_at', 'desc')
            ->get();
        
        return response()->json($applications);
    }

    // Get application details
    public function getApplicationDetails($id)
    {
        $application = Application::with(['student', 'internship', 'reports', 'evaluations'])
            ->find($id);
        
        if (!$application) {
            return response()->json(['message' => 'Application not found'], 404);
        }
        
        return response()->json($application);
    }

    // Approve application
    public function approveApplication(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'comments' => 'required|string|min:3',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $application = Application::find($id);
        
        if (!$application) {
            return response()->json(['message' => 'Application not found'], 404);
        }

        $application->update([
            'supervisor_approved' => true,
            'supervisor_comments' => $request->comments,
            'status' => 'under_industry_review',
        ]);

        // Send notification to student
        \App\Models\Notification::create([
            'user_id' => $application->student_id,
            'title' => 'Application Approved by Supervisor',
            'message' => "Your application for {$application->internship->title} has been approved by the supervisor. It's now under industry review.",
            'type' => 'application',
            'read' => false,
        ]);
        
        // Send notification to mentor (internship owner)
        if ($application->internship && $application->internship->posted_by) {
            \App\Models\Notification::create([
                'user_id' => $application->internship->posted_by,
                'title' => 'Application Ready for Review',
                'message' => "{$application->student->name} applied for {$application->internship->title} and has been approved by supervisor. Please review the application.",
                'type' => 'application',
                'read' => false,
            ]);
        }

        return response()->json([
            'message' => 'Application approved successfully',
            'application' => $application->load(['student', 'internship'])
        ]);
    }

    // Reject application
    public function rejectApplication(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'comments' => 'required|string|min:3',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $application = Application::find($id);
        
        if (!$application) {
            return response()->json(['message' => 'Application not found'], 404);
        }

        $application->update([
            'supervisor_approved' => false,
            'supervisor_comments' => $request->comments,
            'status' => 'rejected',
        ]);

        // Send notification to student
        \App\Models\Notification::create([
            'user_id' => $application->student_id,
            'title' => 'Application Rejected by Supervisor',
            'message' => "Your application for {$application->internship->title} has been rejected by the supervisor. Reason: {$request->comments}",
            'type' => 'application',
            'read' => false,
        ]);
        
        // Send notification to mentor (internship owner) about rejection
        if ($application->internship && $application->internship->posted_by) {
            \App\Models\Notification::create([
                'user_id' => $application->internship->posted_by,
                'title' => 'Application Rejected by Supervisor',
                'message' => "{$application->student->name}'s application for {$application->internship->title} was rejected by supervisor. Reason: {$request->comments}",
                'type' => 'application',
                'read' => false,
            ]);
        }

        return response()->json([
            'message' => 'Application rejected',
            'application' => $application->load(['student', 'internship'])
        ]);
    }

    // Get supervised students
    public function getSupervisedStudents()
    {
        $students = Application::where('supervisor_approved', true)
            ->with(['student', 'internship'])
            ->get()
            ->map(function($application) {
                $user = $application->student; // This is the User model
                if ($user) {
                    // Get the Student profile
                    $studentProfile = Student::where('user_id', $user->id)->first();
                    
                    if ($studentProfile) {
                        $studentData = $studentProfile->toArray();
                        $studentData['user'] = $user->toArray();
                        $studentData['user_id'] = $user->id;
                        $studentData['current_internship'] = $application->internship;
                        return $studentData;
                    }
                }
                return null;
            })
            ->filter()
            ->unique('student_id')
            ->values();
        
        return response()->json($students);
    }

    // Submit evaluation
    public function submitEvaluation(Request $request)
    {
        $user = Auth::user();
        
        $validator = Validator::make($request->all(), [
            'student_id' => 'required|exists:users,id',
            'application_id' => 'nullable|exists:applications,id',
            'score' => 'required|integer|min:0|max:100',
            'comments' => 'required|string',
            'criteria' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        // If application_id not provided, find the most recent approved application for this student
        $applicationId = $request->application_id;
        if (!$applicationId) {
            $application = Application::where('student_id', $request->student_id)
                ->where('supervisor_approved', true)
                ->orderBy('created_at', 'desc')
                ->first();
                
            if (!$application) {
                return response()->json(['message' => 'No approved application found for this student'], 404);
            }
            
            $applicationId = $application->id;
        }

        // Check if already evaluated
        $existing = Evaluation::where('application_id', $applicationId)
            ->where('evaluator_id', $user->id)
            ->where('evaluator_type', 'supervisor')
            ->first();
            
        if ($existing) {
            return response()->json(['message' => 'You have already evaluated this application'], 400);
        }

        $evaluation = Evaluation::create([
            'application_id' => $applicationId,
            'evaluator_id' => $user->id,
            'evaluator_type' => 'supervisor',
            'score' => $request->score,
            'comments' => $request->comments,
            'criteria' => json_encode($request->criteria),
            'submitted_at' => now(),
        ]);

        // Send notification to student
        \App\Models\Notification::create([
            'user_id' => $request->student_id,
            'title' => 'Supervisor Evaluation Received',
            'message' => "Your supervisor has evaluated your internship performance. Score: {$request->score}/100",
            'type' => 'evaluation',
            'read' => false,
        ]);

        return response()->json([
            'message' => 'Evaluation submitted successfully',
            'evaluation' => $evaluation->load('application')
        ], 201);
    }

    // Get my evaluations
    public function getMyEvaluations()
    {
        $user = Auth::user();
        
        $evaluations = Evaluation::where('evaluator_id', $user->id)
            ->where('evaluator_type', 'supervisor')
            ->with(['application.student', 'application.internship'])
            ->orderBy('created_at', 'desc')
            ->get();
        
        return response()->json($evaluations);
    }

    // Get student reports
    public function getStudentReports($studentId)
    {
        $reports = \App\Models\Report::whereHas('application', function($query) use ($studentId) {
            $query->where('student_id', $studentId);
        })
        ->with(['application.internship', 'application.student'])
        ->orderBy('created_at', 'desc')
        ->get();
        
        return response()->json($reports);
    }

    // Get all reports from supervised students
    public function getAllReports()
    {
        $reports = \App\Models\Report::whereHas('application', function($query) {
            $query->where('supervisor_approved', true);
        })
        ->with(['application.internship', 'application.student'])
        ->orderBy('created_at', 'desc')
        ->get();
        
        return response()->json($reports);
    }

    // Get dashboard data
    public function getDashboard()
    {
        $pendingApplications = Application::whereIn('status', ['submitted', 'under_academic_review'])->count();
        $approvedApplications = Application::where('supervisor_approved', true)->count();
        $rejectedApplications = Application::where('supervisor_approved', false)
            ->where('status', 'rejected')
            ->count();
        
        $studentsSupervised = Application::where('supervisor_approved', true)
            ->distinct('student_id')
            ->count('student_id');
        
        $recentApplications = Application::whereIn('status', ['submitted', 'under_academic_review'])
            ->with(['student', 'internship'])
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();
        
        $user = Auth::user();
        $evaluationsSubmitted = Evaluation::where('evaluator_id', $user->id)
            ->where('evaluator_type', 'supervisor')
            ->count();
        
        return response()->json([
            'pending_applications' => $pendingApplications,
            'approved_applications' => $approvedApplications,
            'rejected_applications' => $rejectedApplications,
            'students_supervised' => $studentsSupervised,
            'evaluations_submitted' => $evaluationsSubmitted,
            'recent_applications' => $recentApplications,
        ]);
    }
}
