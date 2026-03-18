<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('internships', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description')->nullable();
            $table->text('requirements')->nullable();
            $table->string('company_name')->nullable();
            $table->unsignedBigInteger('posted_by')->nullable();
            $table->date('deadline')->nullable();
            $table->timestamps();
            $table->foreign('posted_by')->references('id')->on('users')->onDelete('set null');
        });

        Schema::create('applications', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('internship_id');
            $table->unsignedBigInteger('student_id');
            $table->enum('status', ['submitted','under_academic_review','under_industry_review','accepted','rejected'])->default('submitted');
            $table->string('resume_url')->nullable();
            $table->text('cover_letter')->nullable();
            $table->timestamps();
            $table->foreign('internship_id')->references('id')->on('internships')->onDelete('cascade');
            $table->foreign('student_id')->references('id')->on('users')->onDelete('cascade');
        });

        Schema::create('evaluations', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('application_id');
            $table->unsignedBigInteger('evaluator_id')->nullable();
            $table->integer('score')->nullable();
            $table->text('comments')->nullable();
            $table->timestamps();
            $table->foreign('application_id')->references('id')->on('applications')->onDelete('cascade');
            $table->foreign('evaluator_id')->references('id')->on('users')->onDelete('set null');
        });
    }

    public function down()
    {
        Schema::dropIfExists('evaluations');
        Schema::dropIfExists('applications');
        Schema::dropIfExists('internships');
    }
};
