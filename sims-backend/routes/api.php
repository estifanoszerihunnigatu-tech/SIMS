<?php
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\StudentController;
use App\Http\Controllers\SupervisorController;
use App\Http\Controllers\MentorController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\InternshipController;
use App\Http\Controllers\ApplicationController;
use App\Http\Controllers\EvaluationController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\NotificationController;

// Public routes
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

// OTP routes (public)
Route::post('/otp/send', [App\Http\Controllers\OtpController::class, 'sendOtp']);
Route::post('/otp/verify', [App\Http\Controllers\OtpController::class, 'verifyOtp']);
Route::post('/otp/check', [App\Http\Controllers\OtpController::class, 'checkVerification']);

// Account request routes (public)
Route::post('/account-requests', [App\Http\Controllers\AccountRequestController::class, 'submitRequest']);

// Test route
Route::get('/auth/login-test', function() {
    return response()->json(['message' => 'Backend is working!', 'timestamp' => now()]);
});

// Public internship browsing
Route::get('/internships', [InternshipController::class, 'index']);
Route::get('/internships/{id}', [InternshipController::class, 'show']);

// Protected routes
Route::middleware('auth:sanctum')->group(function(){
    // Auth routes
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // Student routes
    Route::prefix('student')->group(function() {
        Route::get('/profile', [StudentController::class, 'getProfile']);
        Route::put('/profile', [StudentController::class, 'updateProfile']);
        Route::get('/internships', [StudentController::class, 'browseInternships']);
        Route::get('/internships/{id}', [StudentController::class, 'getInternshipDetails']);
        Route::post('/applications', [StudentController::class, 'submitApplication']);
        Route::get('/applications', [StudentController::class, 'getMyApplications']);
        Route::get('/applications/{id}', [StudentController::class, 'getApplicationDetails']);
        Route::post('/reports', [StudentController::class, 'submitReport']);
        Route::get('/reports', [StudentController::class, 'getMyReports']);
        Route::get('/evaluations', [StudentController::class, 'getMyEvaluations']);
        Route::get('/dashboard', [StudentController::class, 'getDashboard']);
    });

    // Supervisor routes
    Route::prefix('supervisor')->group(function() {
        Route::get('/profile', [SupervisorController::class, 'getProfile']);
        Route::put('/profile', [SupervisorController::class, 'updateProfile']);
        Route::get('/applications', [SupervisorController::class, 'getPendingApplications']);
        Route::get('/applications/{id}', [SupervisorController::class, 'getApplicationDetails']);
        Route::put('/applications/{id}/approve', [SupervisorController::class, 'approveApplication']);
        Route::put('/applications/{id}/reject', [SupervisorController::class, 'rejectApplication']);
        Route::get('/students', [SupervisorController::class, 'getSupervisedStudents']);
        Route::get('/students/{id}/reports', [SupervisorController::class, 'getStudentReports']);
        Route::get('/reports', [SupervisorController::class, 'getAllReports']);
        Route::post('/evaluations', [SupervisorController::class, 'submitEvaluation']);
        Route::get('/evaluations', [SupervisorController::class, 'getMyEvaluations']);
        Route::get('/dashboard', [SupervisorController::class, 'getDashboard']);
    });

    // Mentor routes
    Route::prefix('mentor')->group(function() {
        Route::get('/profile', [MentorController::class, 'getProfile']);
        Route::put('/profile', [MentorController::class, 'updateProfile']);
        Route::post('/internships', [MentorController::class, 'createInternship']);
        Route::get('/internships', [MentorController::class, 'getMyInternships']);
        Route::get('/internships/{id}', [MentorController::class, 'getInternshipDetails']);
        Route::put('/internships/{id}', [MentorController::class, 'updateInternship']);
        Route::delete('/internships/{id}', [MentorController::class, 'deleteInternship']);
        Route::get('/applications', [MentorController::class, 'getApplications']);
        Route::get('/applications/{id}', [MentorController::class, 'getApplicationDetails']);
        Route::get('/applications/{id}/reports', [MentorController::class, 'getInternReports']);
        Route::get('/reports', [MentorController::class, 'getAllReports']);
        Route::put('/applications/{id}/accept', [MentorController::class, 'acceptApplication']);
        Route::put('/applications/{id}/reject', [MentorController::class, 'rejectApplication']);
        Route::post('/evaluations', [MentorController::class, 'submitEvaluation']);
        Route::get('/evaluations', [MentorController::class, 'getMyEvaluations']);
        Route::get('/dashboard', [MentorController::class, 'getDashboard']);
    });

    // Admin routes
    Route::prefix('admin')->group(function() {
        Route::get('/users', [AdminController::class, 'getUsers']);
        Route::post('/users', [AdminController::class, 'createUser']);
        Route::get('/users/{id}', [AdminController::class, 'getUserDetails']);
        Route::put('/users/{id}', [AdminController::class, 'updateUser']);
        Route::delete('/users/{id}', [AdminController::class, 'deleteUser']);
        Route::get('/internships', [AdminController::class, 'getInternships']);
        Route::put('/internships/{id}', [AdminController::class, 'manageInternship']);
        Route::get('/applications', [AdminController::class, 'getApplications']);
        Route::put('/applications/{id}', [AdminController::class, 'manageApplication']);
        Route::get('/reports', [AdminController::class, 'generateReports']);
        Route::get('/analytics', [AdminController::class, 'getAnalytics']);
        Route::get('/logs', [AdminController::class, 'getLogs']);
        Route::get('/dashboard', [AdminController::class, 'getDashboard']);
        
        // Account request management
        Route::get('/account-requests', [App\Http\Controllers\AccountRequestController::class, 'getRequests']);
        Route::get('/account-requests/statistics', [App\Http\Controllers\AccountRequestController::class, 'getStatistics']);
        Route::get('/account-requests/{id}', [App\Http\Controllers\AccountRequestController::class, 'getRequestDetails']);
        Route::put('/account-requests/{id}/approve', [App\Http\Controllers\AccountRequestController::class, 'approveRequest']);
        Route::put('/account-requests/{id}/reject', [App\Http\Controllers\AccountRequestController::class, 'rejectRequest']);
    });

    // Notification routes
    Route::prefix('notifications')->group(function() {
        Route::get('/', [NotificationController::class, 'getNotifications']);
        Route::get('/unread-count', [NotificationController::class, 'getUnreadCount']);
        Route::put('/{id}/read', [NotificationController::class, 'markAsRead']);
        Route::put('/read-all', [NotificationController::class, 'markAllAsRead']);
        Route::delete('/{id}', [NotificationController::class, 'deleteNotification']);
    });

    // Legacy routes (for backward compatibility)
    Route::post('/internships', [InternshipController::class, 'store']);
    Route::post('/applications', [ApplicationController::class, 'store']);
    Route::get('/applications', [ApplicationController::class, 'index']);
    Route::post('/evaluations', [EvaluationController::class, 'store']);
    Route::get('/evaluations', [EvaluationController::class, 'index']);
    Route::get('/admin/users', [UserController::class, 'index']);
    Route::post('/admin/users/{id}/role', [UserController::class, 'updateRole']);
});
