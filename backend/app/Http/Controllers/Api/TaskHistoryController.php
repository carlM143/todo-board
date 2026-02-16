<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use Illuminate\Http\Request;

class TaskHistoryController extends Controller
{
    public function index(Request $request, Task $task)
    {
        if ($task->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $histories = $task->histories()
            ->with(['user', 'fromCategory', 'toCategory'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($histories);
    }
}
