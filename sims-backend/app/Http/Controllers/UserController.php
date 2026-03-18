<?php
namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Validator;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        if ($user->role !== 'admin') return response()->json(['message' => 'forbidden'], 403);
        $list = User::orderBy('created_at','desc')->get();
        return response()->json(['data' => $list], 200);
    }

    public function updateRole(Request $request, $id)
    {
        $user = $request->user();
        if ($user->role !== 'admin') return response()->json(['message' => 'forbidden'], 403);

        $v = Validator::make($request->all(), [
            'role' => 'required|in:student,supervisor,mentor,admin'
        ]);
        if ($v->fails()) return response()->json(['errors' => $v->errors()], 422);

        $target = User::find($id);
        if (! $target) return response()->json(['message' => 'not found'], 404);

        $target->role = $request->role;
        $target->save();
        return response()->json(['data' => $target], 200);
    }
}
