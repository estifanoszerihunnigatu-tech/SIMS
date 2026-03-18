<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('internships', function (Blueprint $table) {
            $table->string('duration')->nullable()->after('description');
            $table->string('location')->nullable()->after('duration');
            $table->enum('status', ['draft', 'active', 'closed', 'archived'])->default('active')->after('deadline');
        });
    }

    public function down()
    {
        Schema::table('internships', function (Blueprint $table) {
            $table->dropColumn(['duration', 'location', 'status']);
        });
    }
};
