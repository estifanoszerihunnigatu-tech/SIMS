<?php

namespace App\Http\Controllers;

use App\Models\OtpVerification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Validator;
use Carbon\Carbon;

class OtpController extends Controller
{
    // Send OTP to email
    public function sendOtp(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $email = $request->email;
        
        // Generate 6-digit OTP
        $otp = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
        
        // Delete old OTPs for this email
        OtpVerification::where('email', $email)->delete();
        
        // Create new OTP (expires in 10 minutes)
        $otpRecord = OtpVerification::create([
            'email' => $email,
            'otp' => $otp,
            'expires_at' => Carbon::now()->addMinutes(10),
            'verified' => false
        ]);

        // Send email
        try {
            Mail::raw(
                "Your OTP verification code is: {$otp}\n\n" .
                "This code will expire in 10 minutes.\n\n" .
                "If you did not request this code, please ignore this email.\n\n" .
                "Best regards,\n" .
                "Student Internship Management System (SIMS)",
                function ($message) use ($email) {
                    $message->to($email)
                            ->subject('Your OTP Verification Code - SIMS')
                            ->from(env('MAIL_FROM_ADDRESS'), 'SIMS - Student Internship Management System');
                }
            );

            return response()->json([
                'message' => 'OTP sent successfully to your email',
                'expires_in_minutes' => 10
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Failed to send OTP email',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // Verify OTP
    public function verifyOtp(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'otp' => 'required|string|size:6',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $email = $request->email;
        $otp = $request->otp;

        // Find the OTP record
        $otpRecord = OtpVerification::where('email', $email)
            ->where('otp', $otp)
            ->where('verified', false)
            ->first();

        if (!$otpRecord) {
            return response()->json([
                'message' => 'Invalid OTP code'
            ], 400);
        }

        // Check if expired
        if ($otpRecord->isExpired()) {
            return response()->json([
                'message' => 'OTP code has expired. Please request a new one.'
            ], 400);
        }

        // Mark as verified
        $otpRecord->update(['verified' => true]);

        return response()->json([
            'message' => 'OTP verified successfully',
            'verified' => true
        ]);
    }

    // Check if email is verified
    public function checkVerification(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $email = $request->email;

        $verified = OtpVerification::where('email', $email)
            ->where('verified', true)
            ->where('expires_at', '>', Carbon::now())
            ->exists();

        return response()->json([
            'verified' => $verified
        ]);
    }
}
