<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Application;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;

class ApplicationController extends Controller
{
    public function store(Request $request)
    {
        $v = Validator::make($request->all(), [
            'internship_id' => 'required|exists:internships,id',
            'resume' => 'nullable|file|mimes:pdf,doc,docx|max:5120',
            'cover_letter' => 'nullable|string'
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $data = $v->validated();
        $data['student_id'] = $request->user()->id;

        // handle resume file upload
        if ($request->hasFile('resume')) {
            $path = $request->file('resume')->store('resumes', 'public');
            // Storage::url will typically return '/storage/resumes/..'
            $data['resume_url'] = Storage::url($path);
        }

        $app = Application::create($data);

        return response()->json(['data' => $app], 201);
    }

    public function index(Request $request)
    {
        $user = $request->user();
        if ($user->role === 'student') {
            $list = Application::where('student_id', $user->id)->get();
        } else {
            $list = Application::orderBy('created_at','desc')->get();
        }
        return response()->json(['data' => $list], 200);
    }
}

