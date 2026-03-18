<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Application extends Model
{
    use HasFactory;

    protected $fillable = [
        'internship_id',
        'student_id',
        'status',
        'supervisor_approved',
        'mentor_approved',
        'supervisor_comments',
        'mentor_comments',
        'admin_comments',
        'resume_url',
        'cover_letter',
        'submitted_at'
    ];

    protected $casts = [
        'supervisor_approved' => 'boolean',
        'mentor_approved' => 'boolean',
        'submitted_at' => 'datetime',
    ];

    // Relationships
    public function internship()
    {
        return $this->belongsTo(Internship::class);
    }

    public function student()
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function studentProfile()
    {
        return $this->hasOne(Student::class, 'user_id', 'student_id');
    }

    public function reports()
    {
        return $this->hasMany(Report::class);
    }

    public function evaluations()
    {
        return $this->hasMany(Evaluation::class);
    }

    // Scopes
    public function scopePending($query)
    {
        return $query->where('status', 'submitted');
    }

    public function scopeApproved($query)
    {
        return $query->where('status', 'accepted');
    }
}
