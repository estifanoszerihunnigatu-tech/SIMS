<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Evaluation;
use App\Models\Application;
use Illuminate\Support\Facades\Validator;

class EvaluationController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        if ($user->role === 'student') {
            // students see evaluations for their applications
            $data = Evaluation::whereHas('application', function($q) use ($user){
                $q->where('student_id', $user->id);
            })->get();
        } elseif (in_array($user->role, ['supervisor','mentor','admin'])) {
            $data = Evaluation::orderBy('created_at','desc')->get();
        } else {
            return response()->json(['message' => 'forbidden'], 403);
        }
        return response()->json(['data' => $data], 200);
    }

    public function store(Request $request)
    {
        $user = $request->user();
        if (! in_array($user->role, ['supervisor','mentor','admin'])) {
            return response()->json(['message' => 'forbidden'], 403);
        }

        $v = Validator::make($request->all(), [
            'application_id' => 'required|exists:applications,id',
            'score' => 'required|integer|min:0|max:100',
            'comments' => 'nullable|string'
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $data = $v->validated();
        $data['evaluator_id'] = $user->id;
        $eval = Evaluation::create($data);

        return response()->json(['data' => $eval], 201);
    }
}
