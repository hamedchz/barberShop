<?php

namespace App\Http\Controllers\Admin;

use App\Enums\Casts\PageContactSubmissionStatus;
use App\Http\Controllers\Controller;
use App\Models\PageContactSubmission;
use App\Supports\StickyAlert;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PageContactSubmissionController extends Controller
{
    /**
     * فهرست پیام‌های تماس با ما
     */
    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:150'],

            'status' => [
                'nullable',
                'string',
                Rule::in([
                    'all',
                    ...array_map(
                        fn($case) => $case->value,
                        PageContactSubmissionStatus::cases()
                    ),
                ]),
            ],

            'archive' => [
                'nullable',
                'string',
                Rule::in(['active', 'archived']),
            ],

            'page' => ['nullable', 'integer', 'min:1'],
        ]);

        $search = trim($validated['search'] ?? '');
        $status = $validated['status'] ?? 'all';
        $archive = $validated['archive'] ?? 'active';
        // آمار کلی؛ مستقل از جستجو و فیلتر
        $statusCounts = PageContactSubmission::query()
            ->notArchived()
            ->selectRaw('status, COUNT(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        $stats = [
            'total' => (int) $statusCounts->sum(),
            'new' => (int) ($statusCounts['new'] ?? 0),
            'read' => (int) ($statusCounts['read'] ?? 0),
            'answered' => (int) ($statusCounts['answered'] ?? 0),
            'closed' => (int) ($statusCounts['closed'] ?? 0),

            'archived' => PageContactSubmission::query()
                ->archived()
                ->count(),
        ];

        $query = PageContactSubmission::query()
            ->with(['page:id,title,slug']);

        if ($archive === 'archived') {
            $query->archived();
        } else {
            $query->notArchived();
        }

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('subject', 'like', "%{$search}%");
            });
        }

        $messages = $query
            ->latest()
            ->paginate(33)
            ->withQueryString();

        $items = collect($messages->items())
            ->map(fn(PageContactSubmission $item) => [
                'id' => $item->id,
                'name' => $item->name,
                'phone' => $item->phone,
                'email' => $item->email,
                'subject' => $item->subject,
                'message' => $item->message,
                'status' => $item->status->value,
                'created_at' => $item->created_at?->toISOString(),
                'page' => $item->page ? [
                    'id' => $item->page->id,
                    'title' => $item->page->title,
                    'slug' => $item->page->slug,
                ] : null,
            ])
            ->values();

        return Inertia::render(
            'Admin/PageContactSubmissions/Index',
            [
                'items' => $items,
                'stats' => $stats,
                'filters' => [
                    'search' => $search,
                    'status' => $status,
                    'archive' => $archive,
                ],
                'pagination' => [
                    'links' => $messages->linkCollection(),
                    'current_page' => $messages->currentPage(),
                    'last_page' => $messages->lastPage(),
                    'per_page' => $messages->perPage(),
                    'total' => $messages->total(),
                ],
            ]
        );
    }

    /**
     * مشاهده جزئیات پیام
     */
    public function show(PageContactSubmission $submission): Response
    {
        // بارگذاری روابط موردنیاز
        $submission->load([
            'page:id,title,slug',
            'user:id,name',
            'handler:id,name',
        ]);

        // اولین مشاهده پیام جدید
        if (
            !$submission->archived_at &&
            $submission->status === PageContactSubmissionStatus::NEW
        ) {
            $submission->status = PageContactSubmissionStatus::READ;
            $submission->read_at = now();
            $submission->save();
        }

        return Inertia::render(
            'Admin/PageContactSubmissions/Show',
            [
                'submission' => [
                    'id' => $submission->id,
                    'name' => $submission->name,
                    'phone' => $submission->phone,
                    'email' => $submission->email,
                    'subject' => $submission->subject,
                    'message' => $submission->message,
                    'status' => $submission->status->value,
                    'admin_note' => $submission->admin_note,

                    'created_at' => $submission->created_at?->toISOString(),
                    'read_at' => $submission->read_at?->toISOString(),
                    'answered_at' => $submission->answered_at?->toISOString(),
                    'closed_at' => $submission->closed_at?->toISOString(),

                    'page' => $submission->page ? [
                        'id' => $submission->page->id,
                        'title' => $submission->page->title,
                        'slug' => $submission->page->slug,
                    ] : null,

                    'user' => $submission->user ? [
                        'id' => $submission->user->id,
                        'name' => $submission->user->name,
                    ] : null,

                    'handler' => $submission->handler ? [
                        'id' => $submission->handler->id,
                        'name' => $submission->handler->name,
                    ] : null,
                ],

                'canUpdate' => auth()->user()
                    ->can('pages-messages-update'),

                'canDelete' => auth()->user()
                    ->can('pages-messages-delete'),
            ]
        );
    }

    /**
     * تغییر وضعیت و یادداشت داخلی
     */
    public function update(Request $request, PageContactSubmission $submission)
    {

        $validated = $request->validate([
            'status' => [
                'required',
                'string',
                Rule::enum(PageContactSubmissionStatus::class),
            ],
            'admin_note' => ['nullable', 'string', 'max:5000'],
        ], [
            'status.required' => 'وضعیت پیام الزامی است.',
            'status.enum' => 'وضعیت انتخاب‌شده معتبر نیست.',
            'admin_note.max' => 'یادداشت نمی‌تواند بیشتر از ۵۰۰۰ کاراکتر باشد.',
        ]);

        $newStatus = PageContactSubmissionStatus::from(
            $validated['status']
        );

        $submission->status = $newStatus;
        $submission->admin_note = $validated['admin_note'] ?? null;
        $submission->handled_by = $request->user()->id;

        // ثبت زمان اولین خواندن
        if (
            $newStatus === PageContactSubmissionStatus::READ
            && !$submission->read_at
        ) {
            $submission->read_at = now();
        }

        // ثبت زمان پاسخ‌گویی
        if ($newStatus === PageContactSubmissionStatus::ANSWERED) {
            $submission->answered_at = now();

            if (!$submission->read_at) {
                $submission->read_at = now();
            }
        }

        // ثبت زمان بسته‌شدن
        if ($newStatus === PageContactSubmissionStatus::CLOSED) {
            $submission->closed_at = now();

            if (!$submission->read_at) {
                $submission->read_at = now();
            }
        }

        $submission->save();

        StickyAlert::toast('تغییرات پیام با موفقیت ذخیره شد.', 'success');

        return to_route('admin.page-contact-submissions.index');
    }

    /**
     * حذف پیام
     */
    public function destroy(PageContactSubmission $submission)
    {
        $submission->delete();

        return redirect()
            ->route('admin.page-contact-submissions.index')
            ->with('success', 'پیام با موفقیت حذف شد.');
    }
}
