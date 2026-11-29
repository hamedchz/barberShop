<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('page_contact_submissions', function (Blueprint $table) {
            $table->timestamp('archived_at')
                ->nullable()
                ->after('closed_at')
                ->index();
        });
    }

    public function down(): void
    {
        Schema::table('page_contact_submissions', function (Blueprint $table) {
            $table->dropIndex(['archived_at']);
            $table->dropColumn('archived_at');
        });
    }
};
