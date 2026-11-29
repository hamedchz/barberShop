<?php

namespace App\Console\Commands;

use App\Enums\Casts\PageContactSubmissionStatus;
use App\Models\PageContactSubmission;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;


#[Signature('contact-submissions:manage')]
#[Description('مدیریت خودکار پیام‌های تماس با ما و بایگانی پیام‌های قدیمی')]
class ManageContactSubmissions extends Command
{
    // protected $signature = 'contact-submissions:manage';

    // protected $description = 'مدیریت خودکار پیام‌های تماس با ما و بایگانی پیام‌های قدیمی';
    public function handle(): int
    {
        $this->info('شروع مدیریت پیام‌های تماس با ما...');

        $archivedCount = DB::transaction(function () {
            return PageContactSubmission::query()
                ->where('status', PageContactSubmissionStatus::CLOSED)
                ->whereNull('archived_at')
                ->whereNotNull('closed_at')
                ->where('closed_at', '<=', now()->subDays(90))
                ->update([
                    'archived_at' => now(),
                ]);
        });

        $this->info("تعداد پیام‌های بایگانی‌شده: {$archivedCount}");

        $needsAttentionCount = PageContactSubmission::query()
            ->needsAttention()
            ->count();

        $this->info("تعداد پیام‌های نیازمند پیگیری: {$needsAttentionCount}");

        $this->info('مدیریت پیام‌ها با موفقیت انجام شد.');

        return self::SUCCESS;
    }
}
