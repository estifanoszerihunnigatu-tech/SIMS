<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CompanyMentor extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'mentor_id',
        'company_name',
        'company_address'
    ];

    // Relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function internships()
    {
        return $this->hasMany(Internship::class, 'posted_by', 'user_id');
    }

    public function evaluations()
    {
        return $this->hasMany(Evaluation::class, 'evaluator_id', 'user_id')
            ->where('evaluator_type', 'mentor');
    }
}
