<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use App\Models\TaskHistory;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function index(Request $request)
    {
        $tasks = $request->user()
            ->tasks()
            ->with('category')
            ->orderBy('order')
            ->get();

        return response()->json($tasks);
    }

    public function store(Request $request)
    {
        $request->validate([
            'category_id' => 'required|exists:categories,id',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'expiry_date' => 'nullable|date',
        ]);

        // Verify category belongs to user
        $category = $request->user()->categories()->find($request->category_id);
        if (!$category) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $maxOrder = Task::where('category_id', $request->category_id)->max('order') ?? -1;

        $task = $request->user()->tasks()->create([
            'category_id' => $request->category_id,
            'title' => $request->title,
            'description' => $request->description,
            'expiry_date' => $request->expiry_date,
            'order' => $maxOrder + 1,
        ]);

        // Create history
        TaskHistory::create([
            'task_id' => $task->id,
            'user_id' => $request->user()->id,
            'action' => 'created',
            'to_category_id' => $task->category_id,
            'changes' => ['title' => $task->title],
        ]);

        return response()->json($task->load('category'), 201);
    }

    public function show(Request $request, Task $task)
    {
        if ($task->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->json($task->load(['category', 'histories.fromCategory', 'histories.toCategory']));
    }

    public function update(Request $request, Task $task)
    {
        if ($task->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'expiry_date' => 'nullable|date',
        ]);

        $changes = [];
        foreach (['title', 'description', 'expiry_date'] as $field) {
            if ($request->has($field) && $request->$field !== $task->$field) {
                $changes[$field] = [
                    'old' => $task->$field,
                    'new' => $request->$field,
                ];
            }
        }

        $task->update($request->only(['title', 'description', 'expiry_date']));

        if (!empty($changes)) {
            TaskHistory::create([
                'task_id' => $task->id,
                'user_id' => $request->user()->id,
                'action' => 'updated',
                'changes' => $changes,
            ]);
        }

        return response()->json($task->load('category'));
    }

    public function saveDraft(Request $request, Task $task)
    {
        if ($task->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $request->validate([
            'draft_description' => 'nullable|string',
        ]);

        $task->update(['draft_description' => $request->draft_description]);

        return response()->json($task);
    }

    public function destroy(Request $request, Task $task)
    {
        if ($task->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        TaskHistory::create([
            'task_id' => $task->id,
            'user_id' => $request->user()->id,
            'action' => 'deleted',
            'changes' => ['title' => $task->title],
        ]);

        $task->delete();

        return response()->json(['message' => 'Task deleted successfully']);
    }

    public function move(Request $request, Task $task)
    {
        if ($task->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $request->validate([
            'category_id' => 'required|exists:categories,id',
            'order' => 'required|integer',
        ]);

        // Verify new category belongs to user
        $newCategory = $request->user()->categories()->find($request->category_id);
        if (!$newCategory) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $oldCategoryId = $task->category_id;

        $task->update([
            'category_id' => $request->category_id,
            'order' => $request->order,
        ]);

        // Create history
        TaskHistory::create([
            'task_id' => $task->id,
            'user_id' => $request->user()->id,
            'action' => 'moved',
            'from_category_id' => $oldCategoryId,
            'to_category_id' => $request->category_id,
        ]);

        return response()->json($task->load('category'));
    }

    public function reorder(Request $request)
    {
        $request->validate([
            'tasks' => 'required|array',
            'tasks.*.id' => 'required|exists:tasks,id',
            'tasks.*.order' => 'required|integer',
            'tasks.*.category_id' => 'required|exists:categories,id',
        ]);

        foreach ($request->tasks as $taskData) {
            $task = Task::where('id', $taskData['id'])
                ->where('user_id', $request->user()->id)
                ->first();

            if ($task) {
                $oldCategoryId = $task->category_id;

                $task->update([
                    'order' => $taskData['order'],
                    'category_id' => $taskData['category_id'],
                ]);

                // Create history if moved to different category
                if ($oldCategoryId != $taskData['category_id']) {
                    TaskHistory::create([
                        'task_id' => $task->id,
                        'user_id' => $request->user()->id,
                        'action' => 'moved',
                        'from_category_id' => $oldCategoryId,
                        'to_category_id' => $taskData['category_id'],
                    ]);
                }
            }
        }

        return response()->json(['message' => 'Tasks reordered successfully']);
    }
}
