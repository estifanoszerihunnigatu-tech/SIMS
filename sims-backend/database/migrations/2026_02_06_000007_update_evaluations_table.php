<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('evaluations', function (Blueprint $table) {
            $table->enum('evaluator_type', ['supervisor', 'mentor'])->after('evaluator_id');
            $table->json('criteria')->nullable()->after('comments');
            $table->timestamp('submitted_at')->nullable()->after('criteria');
        });
    }

    public function down()
    {
        Schema::table('evaluations', function (Blueprint $table) {
            $table->dropColumn(['evaluator_type', 'criteria', 'submitted_at']);
        });
    }
};
