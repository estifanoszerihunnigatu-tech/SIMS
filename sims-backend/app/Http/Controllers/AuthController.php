<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use App\Models\User;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        // SECURITY: Public registration is disabled
        // Only admins can create users via /api/admin/users endpoint
        return response()->json([
            'message' => 'Public registration is disabled for security reasons. Please contact your system administrator to create an account.',
            'error' => 'REGISTRATION_DISABLED'
        ], 403);

        /* ORIGINAL CODE - DISABLED FOR SECURITY
        $v = Validator::make($request->all(), [
            'name' => 'required|string|max:191',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:6',
            'role' => 'in:student,supervisor,mentor,admin'
        ]);
        if ($v->fails()) {
            return response()->json(['errors' => $v->errors()], 422);
        }

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => $request->role ?? 'student'
        ]);

        // Create role-specific profile
        $role = $request->role ?? 'student';
        
        if ($role === 'student') {
            \App\Models\Student::create([
                'user_id' => $user->id,
                'student_id' => 'STU' . str_pad($user->id, 5, '0', STR_PAD_LEFT),
                'major' => 'Not specified',
                'year' => 1,
                'gpa' => 0.0
            ]);
        } elseif ($role === 'mentor') {
            \App\Models\CompanyMentor::create([
                'user_id' => $user->id,
                'mentor_id' => 'MEN' . str_pad($user->id, 5, '0', STR_PAD_LEFT),
                'company_name' => 'Not specified',
                'position' => 'Not specified',
                'department' => 'Not specified'
            ]);
        } elseif ($role === 'supervisor') {
            \App\Models\UniversitySupervisor::create([
                'user_id' => $user->id,
                'supervisor_id' => 'SUP' . str_pad($user->id, 5, '0', STR_PAD_LEFT),
                'department' => 'Not specified'
            ]);
        }

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json(['user' => $user, 'token' => $token], 201);
        */
    }

    public function login(Request $request)
    {
        $v = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required|string'
        ]);
        if ($v->fails()) {
            return response()->json(['errors' => $v->errors()], 422);
        }

        $user = User::where('email', $request->email)->first();
        if (! $user || ! Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'invalid credentials'], 401);
        }

        $token = $user->createToken('api-token')->plainTextToken;
        return response()->json(['user' => $user, 'token' => $token], 200);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logged out successfully']);
    }
}
