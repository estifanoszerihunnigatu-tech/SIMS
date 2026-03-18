<?php

namespace App\Http\Controllers;

use App\Models\AccountRequest;
use App\Models\User;
use App\Models\Student;
use App\Models\UniversitySupervisor;
use App\Models\CompanyMentor;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;

class AccountRequestController extends Controller
{
    // Public endpoint - Submit account request
    public function submitRequest(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email|unique:account_requests,email',
            'role' => 'required|in:student,supervisor,mentor',
            'reason' => 'required|string|min:10',
            'phone' => 'nullable|string|max:20',
            'student_id' => 'nullable|string|max:50',
            'department' => 'nullable|string|max:100',
            'company_name' => 'nullable|string|max:100',
            'email_verified' => 'required|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        // Check if email is verified via OTP
        if (!$request->email_verified) {
            return response()->json([
                'message' => 'Email must be verified before submitting request'
            ], 400);
        }

        // Verify OTP was actually completed
        $otpVerified = \App\Models\OtpVerification::where('email', $request->email)
            ->where('verified', true)
            ->where('expires_at', '>', now())
            ->exists();

        if (!$otpVerified) {
            return response()->json([
                'message' => 'Email verification has expired. Please verify your email again.'
            ], 400);
        }

        $accountRequest = AccountRequest::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => null, // Admin will set password on approval
            'role' => $request->role,
            'reason' => $request->reason,
            'phone' => $request->phone,
            'student_id' => $request->student_id,
            'department' => $request->department,
            'company_name' => $request->company_name,
            'status' => 'pending',
        ]);

        // Notify all admins
        $admins = User::where('role', 'admin')->get();
        foreach ($admins as $admin) {
            Notification::create([
                'user_id' => $admin->id,
                'type' => 'account_request',
                'title' => 'New Account Request',
                'message' => "{$request->name} has requested a {$request->role} account.",
                'data' => json_encode([
                    'request_id' => $accountRequest->id,
                    'name' => $request->name,
                    'email' => $request->email,
                    'role' => $request->role
                ])
            ]);
        }

        return response()->json([
            'message' => 'Account request submitted successfully. You will be notified once reviewed.',
            'request' => $accountRequest
        ], 201);
    }

    // Admin endpoint - Get all account requests
    public function getRequests(Request $request)
    {
        $query = AccountRequest::query();

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $requests = $query->with('reviewer')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($requests);
    }

    // Admin endpoint - Get single request details
    public function getRequestDetails($id)
    {
        $request = AccountRequest::with('reviewer')->find($id);

        if (!$request) {
            return response()->json(['message' => 'Request not found'], 404);
        }

        return response()->json($request);
    }

    // Admin endpoint - Approve request
    public function approveRequest(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'password' => 'required|string|min:6',
            'admin_notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $accountRequest = AccountRequest::find($id);

        if (!$accountRequest) {
            return response()->json(['message' => 'Request not found'], 404);
        }

        if ($accountRequest->status !== 'pending') {
            return response()->json(['message' => 'Request already processed'], 400);
        }

        DB::beginTransaction();
        try {
            // Create user account with admin-provided password
            $user = User::create([
                'name' => $accountRequest->name,
                'email' => $accountRequest->email,
                'password' => Hash::make($request->password), // Admin sets password
                'role' => $accountRequest->role,
            ]);

            // Create role-specific profile
            switch ($accountRequest->role) {
                case 'student':
                    Student::create([
                        'user_id' => $user->id,
                        'student_id' => $accountRequest->student_id ?? 'STU' . str_pad($user->id, 6, '0', STR_PAD_LEFT),
                        'major' => 'Not specified',
                        'year' => 1,
                        'gpa' => 0.0
                    ]);
                    break;
                case 'supervisor':
                    UniversitySupervisor::create([
                        'user_id' => $user->id,
                        'supervisor_id' => 'SUP' . str_pad($user->id, 6, '0', STR_PAD_LEFT),
                        'department' => $accountRequest->department ?? 'General',
                    ]);
                    break;
                case 'mentor':
                    CompanyMentor::create([
                        'user_id' => $user->id,
                        'mentor_id' => 'MEN' . str_pad($user->id, 6, '0', STR_PAD_LEFT),
                        'company_name' => $accountRequest->company_name ?? 'Unknown Company',
                    ]);
                    break;
            }

            // Update request status
            $accountRequest->update([
                'status' => 'approved',
                'reviewed_at' => now(),
                'reviewed_by' => $request->user()->id,
                'admin_notes' => $request->admin_notes,
            ]);

            // Create notification for user (they can't see it yet, but it will be there when they login)
            Notification::create([
                'user_id' => $user->id,
                'type' => 'account_approved',
                'title' => 'Account Approved',
                'message' => 'Your account request has been approved! You can now login to the system. Your password has been sent to your email.',
            ]);

            // Send email to user with their credentials
            try {
                Mail::raw(
                    "Hello {$accountRequest->name},\n\n" .
                    "Your account request has been approved!\n\n" .
                    "You can now login to the Student Internship Management System with the following credentials:\n\n" .
                    "Email: {$accountRequest->email}\n" .
                    "Password: {$request->password}\n\n" .
                    "Login URL: " . env('FRONTEND_URL', 'http://localhost:3000') . "/login\n\n" .
                    "For security reasons, we recommend changing your password after your first login.\n\n" .
                    "Best regards,\n" .
                    "SIMS Administration Team",
                    function ($message) use ($accountRequest) {
                        $message->to($accountRequest->email)
                                ->subject('Account Approved - Your Login Credentials - SIMS')
                                ->from(env('MAIL_FROM_ADDRESS'), 'SIMS - Student Internship Management System');
                    }
                );
            } catch (\Exception $e) {
                // Log email error but don't fail the approval
                \Log::error('Failed to send approval email: ' . $e->getMessage());
            }

            DB::commit();

            return response()->json([
                'message' => 'Account request approved and user created successfully. Credentials have been sent to user\'s email.',
                'user' => $user,
                'password' => $request->password, // Return password so admin can see it too
                'email_sent' => true
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'message' => 'Failed to approve request',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // Admin endpoint - Reject request
    public function rejectRequest(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'admin_notes' => 'required|string|min:10',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $accountRequest = AccountRequest::find($id);

        if (!$accountRequest) {
            return response()->json(['message' => 'Request not found'], 404);
        }

        if ($accountRequest->status !== 'pending') {
            return response()->json(['message' => 'Request already processed'], 400);
        }

        $accountRequest->update([
            'status' => 'rejected',
            'reviewed_at' => now(),
            'reviewed_by' => $request->user()->id,
            'admin_notes' => $request->admin_notes,
        ]);

        return response()->json([
            'message' => 'Account request rejected',
            'request' => $accountRequest
        ]);
    }

    // Admin endpoint - Get statistics
    public function getStatistics()
    {
        $stats = [
            'pending' => AccountRequest::where('status', 'pending')->count(),
            'approved' => AccountRequest::where('status', 'approved')->count(),
            'rejected' => AccountRequest::where('status', 'rejected')->count(),
            'total' => AccountRequest::count(),
        ];

        return response()->json($stats);
    }
}
