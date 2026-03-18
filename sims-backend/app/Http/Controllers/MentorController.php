<?php

namespace App\Http\Controllers;

use App\Models\CompanyMentor;
use App\Models\Internship;
use App\Models\Application;
use App\Models\Evaluation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class MentorController extends Controller
{
    // Get mentor profile
    public function getProfile()
    {
        $user = Auth::user();
        $mentor = CompanyMentor::where('user_id', $user->id)->first();
        
        if (!$mentor) {
            return response()->json(['message' => 'Mentor profile not found'], 404);
        }
        
        // Add user data to mentor profile
        $mentorData = $mentor->toArray();
        $mentorData['user'] = $user->toArray();
        
        return response()->json($mentorData);
    }

    // Update mentor profile
    public function updateProfile(Request $request)
    {
        $user = Auth::user();
        
        $validator = Validator::make($request->all(), [
            'mentor_id' => 'sometimes|string|unique:company_mentors,mentor_id,' . $user->id . ',user_id',
            'company_name' => 'sometimes|string|max:255',
            'company_address' => 'sometimes|string|max:500',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $mentor = CompanyMentor::updateOrCreate(
            ['user_id' => $user->id],
            $request->only(['mentor_id', 'company_name', 'company_address'])
        );

        return response()->json(['message' => 'Profile updated successfully', 'mentor' => $mentor]);
    }

    // Create internship posting
    public function createInternship(Request $request)
    {
        $user = Auth::user();
        
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'requirements' => 'nullable|string',
            'duration' => 'nullable|string',
            'location' => 'nullable|string',
            'company_name' => 'required|string',
            'deadline' => 'required|date|after:today',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $internship = Internship::create([
            'title' => $request->title,
            'description' => $request->description,
            'requirements' => $request->requirements,
            'duration' => $request->duration,
            'location' => $request->location,
            'company_name' => $request->company_name,
            'posted_by' => $user->id,
            'deadline' => $request->deadline,
            'status' => 'active',
        ]);

        return response()->json([
            'message' => 'Internship posted successfully',
            'internship' => $internship
        ], 201);
    }

    // Get my internships
    public function getMyInternships()
    {
        $user = Auth::user();
        
        $internships = Internship::where('posted_by', $user->id)
            ->withCount('applications')
            ->orderBy('created_at', 'desc')
            ->get();
        
        return response()->json($internships);
    }

    // Get internship details
    public function getInternshipDetails($id)
    {
        $user = Auth::user();
        
        $internship = Internship::where('id', $id)
            ->where('posted_by', $user->id)
            ->withCount('applications')
            ->with('applications.student')
            ->first();
        
        if (!$internship) {
            return response()->json(['message' => 'Internship not found'], 404);
        }
        
        return response()->json($internship);
    }

    // Update internship
    public function updateInternship(Request $request, $id)
    {
        $user = Auth::user();
        
        $internship = Internship::where('id', $id)
            ->where('posted_by', $user->id)
            ->first();
        
        if (!$internship) {
            return response()->json(['message' => 'Internship not found'], 404);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'requirements' => 'nullable|string',
            'duration' => 'nullable|string',
            'location' => 'nullable|string',
            'deadline' => 'sometimes|date',
            'status' => 'sometimes|in:draft,active,closed,archived',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $internship->update($request->all());

        return response()->json([
            'message' => 'Internship updated successfully',
            'internship' => $internship
        ]);
    }

    // Delete internship
    public function deleteInternship($id)
    {
        $user = Auth::user();
        
        $internship = Internship::where('id', $id)
            ->where('posted_by', $user->id)
            ->first();
        
        if (!$internship) {
            return response()->json(['message' => 'Internship not found'], 404);
        }

        // Check if there are applications
        if ($internship->applications()->count() > 0) {
            return response()->json([
                'message' => 'Cannot delete internship with existing applications. Consider archiving it instead.'
            ], 400);
        }

        $internship->delete();

        return response()->json(['message' => 'Internship deleted successfully']);
    }

    // Get applications for my internships
    public function getApplications()
    {
        $user = Auth::user();
        
        $applications = Application::whereHas('internship', function($query) use ($user) {
            $query->where('posted_by', $user->id);
        })
        ->with(['student', 'internship'])
        ->orderBy('created_at', 'desc')
        ->get();
        
        return response()->json($applications);
    }

    // Get application details
    public function getApplicationDetails($id)
    {
        $user = Auth::user();
        
        $application = Application::whereHas('internship', function($query) use ($user) {
            $query->where('posted_by', $user->id);
        })
        ->with(['student', 'internship'])
        ->find($id);
        
        if (!$application) {
            return response()->json(['message' => 'Application not found'], 404);
        }
        
        return response()->json($application);
    }

    // Accept application
    public function acceptApplication(Request $request, $id)
    {
        $user = Auth::user();
        
        $validator = Validator::make($request->all(), [
            'comments' => 'required|string|min:3',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $application = Application::whereHas('internship', function($query) use ($user) {
            $query->where('posted_by', $user->id);
        })->find($id);
        
        if (!$application) {
            return response()->json(['message' => 'Application not found'], 404);
        }

        $application->update([
            'mentor_approved' => true,
            'mentor_comments' => $request->comments,
            'status' => 'accepted',
        ]);

        // Send notification to student
        \App\Models\Notification::create([
            'user_id' => $application->student_id,
            'title' => 'Application Accepted!',
            'message' => "Congratulations! Your application for {$application->internship->title} has been accepted by the mentor. {$request->comments}",
            'type' => 'application',
            'read' => false,
        ]);

        return response()->json([
            'message' => 'Application accepted successfully',
            'application' => $application->load(['student', 'internship'])
        ]);
    }

    // Reject application
    public function rejectApplication(Request $request, $id)
    {
        $user = Auth::user();
        
        $validator = Validator::make($request->all(), [
            'comments' => 'required|string|min:3',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $application = Application::whereHas('internship', function($query) use ($user) {
            $query->where('posted_by', $user->id);
        })->find($id);
        
        if (!$application) {
            return response()->json(['message' => 'Application not found'], 404);
        }

        $application->update([
            'mentor_approved' => false,
            'mentor_comments' => $request->comments,
            'status' => 'rejected',
        ]);

        // Send notification to student
        \App\Models\Notification::create([
            'user_id' => $application->student_id,
            'title' => 'Application Rejected by Mentor',
            'message' => "Your application for {$application->internship->title} has been rejected by the mentor. Reason: {$request->comments}",
            'type' => 'application',
            'read' => false,
        ]);
        return response()->json([
            'message' => 'Application rejected',
            'application' => $application->load(['student', 'internship'])
        ]);
    }

    // Submit evaluation
    public function submitEvaluation(Request $request)
    {
        $user = Auth::user();
        
        $validator = Validator::make($request->all(), [
            'application_id' => 'required|exists:applications,id',
            'score' => 'required|integer|min:0|max:100',
            'comments' => 'required|string',
            'criteria' => 'nullable|array',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        // Verify application belongs to mentor's internship
        $application = Application::whereHas('internship', function($query) use ($user) {
            $query->where('posted_by', $user->id);
        })->find($request->application_id);
        
        if (!$application) {
            return response()->json(['message' => 'Application not found'], 404);
        }

        // Check if already evaluated
        $existing = Evaluation::where('application_id', $request->application_id)
            ->where('evaluator_id', $user->id)
            ->where('evaluator_type', 'mentor')
            ->first();
            
        if ($existing) {
            return response()->json(['message' => 'You have already evaluated this application'], 400);
        }

        $evaluation = Evaluation::create([
            'application_id' => $request->application_id,
            'evaluator_id' => $user->id,
            'evaluator_type' => 'mentor',
            'score' => $request->score,
            'comments' => $request->comments,
            'criteria' => $request->criteria,
            'submitted_at' => now(),
        ]);

        // Send notification to student
        \App\Models\Notification::create([
            'user_id' => $application->student_id,
            'title' => 'Mentor Evaluation Received',
            'message' => "Your mentor has evaluated your internship performance. Score: {$request->score}/100",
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
            ->where('evaluator_type', 'mentor')
            ->with(['application.student', 'application.internship'])
            ->orderBy('created_at', 'desc')
            ->get();
        
        return response()->json($evaluations);
    }

    // Get intern reports
    public function getInternReports($applicationId)
    {
        $user = Auth::user();
        
        // Verify this application belongs to mentor's internship
        $application = Application::whereHas('internship', function($query) use ($user) {
            $query->where('posted_by', $user->id);
        })->find($applicationId);
        
        if (!$application) {
            return response()->json(['message' => 'Application not found'], 404);
        }
        
        $reports = \App\Models\Report::where('application_id', $applicationId)
            ->with(['application.internship', 'application.student'])
            ->orderBy('created_at', 'desc')
            ->get();
        
        return response()->json($reports);
    }

    // Get all reports from interns
    public function getAllReports()
    {
        $user = Auth::user();
        
        $reports = \App\Models\Report::whereHas('application.internship', function($query) use ($user) {
            $query->where('posted_by', $user->id);
        })
        ->with(['application.internship', 'application.student'])
        ->orderBy('created_at', 'desc')
        ->get();
        
        return response()->json($reports);
    }

    // Get dashboard data
    public function getDashboard()
    {
        $user = Auth::user();
        
        $activeInternships = Internship::where('posted_by', $user->id)
            ->where('status', 'active')
            ->count();
        
        $totalInternships = Internship::where('posted_by', $user->id)->count();
        
        $pendingApplications = Application::whereHas('internship', function($query) use ($user) {
            $query->where('posted_by', $user->id);
        })->where('status', 'under_industry_review')->count();
        
        $acceptedApplications = Application::whereHas('internship', function($query) use ($user) {
            $query->where('posted_by', $user->id);
        })->where('status', 'accepted')->count();
        
        $currentInterns = Application::whereHas('internship', function($query) use ($user) {
            $query->where('posted_by', $user->id);
        })->where('status', 'accepted')->count();
        
        $recentApplications = Application::whereHas('internship', function($query) use ($user) {
            $query->where('posted_by', $user->id);
        })
        ->with(['student', 'internship'])
        ->orderBy('created_at', 'desc')
        ->limit(5)
        ->get();
        
        $evaluationsSubmitted = Evaluation::where('evaluator_id', $user->id)
            ->where('evaluator_type', 'mentor')
            ->count();
        
        return response()->json([
            'active_internships' => $activeInternships,
            'total_internships' => $totalInternships,
            'pending_applications' => $pendingApplications,
            'accepted_applications' => $acceptedApplications,
            'current_interns' => $currentInterns,
            'evaluations_submitted' => $evaluationsSubmitted,
            'recent_applications' => $recentApplications,
        ]);
    }
}
