<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Internship;
use Illuminate\Support\Facades\Validator;

class InternshipController extends Controller
{
    public function index()
    {
        $list = Internship::orderBy('created_at','desc')->get();
        return response()->json(['data' => $list], 200);
    }

    public function show($id)
    {
        $item = Internship::find($id);
        if (! $item) return response()->json(['message' => 'not found'], 404);
        return response()->json(['data' => $item], 200);
    }

    public function store(Request $request)
    {
        $v = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'requirements' => 'nullable|string',
            'company_name' => 'nullable|string',
            'deadline' => 'nullable|date'
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $data = $v->validated();
        $data['posted_by'] = $request->user()->id;
        $intern = Internship::create($data);
        return response()->json(['data' => $intern], 201);
    }
}
