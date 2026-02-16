<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TaskHistory extends Model
{
    use HasFactory;

    protected $fillable = [
        'task_id',
        'user_id',
        'action',
        'from_category_id',
        'to_category_id',
        'changes',
    ];

    protected $casts = [
        'changes' => 'array',
    ];

    public function task()
    {
        return $this->belongsTo(Task::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function fromCategory()
    {
        return $this->belongsTo(Category::class, 'from_category_id');
    }

    public function toCategory()
    {
        return $this->belongsTo(Category::class, 'to_category_id');
    }
}
