<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\InternshipController;

Route::get('/', function () {
    return view('welcome');
});

// Quick API mappings (use API middleware so routes are stateless/no CSRF)
Route::middleware('api')->group(function () {
    Route::post('/api/auth/register', [AuthController::class, 'register']);
    Route::post('/api/auth/login', [AuthController::class, 'login']);

    // quick test GET login (use only for local testing)
    Route::get('/api/auth/login-test', function (\Illuminate\Http\Request $request) {
        $email = $request->query('email');
        $password = $request->query('password');
        if (! $email || ! $password) {
            return response()->json(['message' => 'email and password required'], 422);
        }
        $user = App\Models\User::where('email', $email)->first();
        if (! $user || ! Illuminate\Support\Facades\Hash::check($password, $user->password)) {
            return response()->json(['message' => 'invalid credentials'], 401);
        }
        $token = $user->createToken('api-token')->plainTextToken;
        return response()->json(['user' => $user, 'token' => $token], 200);
    });

    Route::get('/api/internships', [InternshipController::class, 'index']);
    Route::get('/api/internships/{id}', [InternshipController::class, 'show']);
});
