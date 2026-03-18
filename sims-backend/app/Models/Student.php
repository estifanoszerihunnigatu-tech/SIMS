<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Student extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'student_id',
        'major',
        'year',
        'gpa',
        'skills',
        'resume_path',
        'department'
    ];

    protected $casts = [
        'skills' => 'array',
        'gpa' => 'decimal:2'
    ];

    // Relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function applications()
    {
        return $this->hasMany(Application::class, 'student_id', 'user_id');
    }
}
