<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('applications', function (Blueprint $table) {
            $table->boolean('supervisor_approved')->default(false)->after('status');
            $table->boolean('mentor_approved')->default(false)->after('supervisor_approved');
            $table->text('supervisor_comments')->nullable()->after('mentor_approved');
            $table->text('mentor_comments')->nullable()->after('supervisor_comments');
            $table->timestamp('submitted_at')->nullable()->after('cover_letter');
        });
    }

    public function down()
    {
        Schema::table('applications', function (Blueprint $table) {
            $table->dropColumn(['supervisor_approved', 'mentor_approved', 'supervisor_comments', 'mentor_comments', 'submitted_at']);
        });
    }
};
