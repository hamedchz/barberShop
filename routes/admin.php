<?php

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Admin\BankController;
use App\Http\Controllers\Admin\BarberBookingController;
use App\Http\Controllers\Admin\BarberController;
use App\Http\Controllers\Admin\CommissionController;
use App\Http\Controllers\Admin\CustomerController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\DisputeController;
use App\Http\Controllers\Admin\FinanceController;
use App\Http\Controllers\Admin\FinanceExportController;
use App\Http\Controllers\Admin\NeedsAttentionController;
use App\Http\Controllers\Admin\NotificationController;
use App\Http\Controllers\Admin\PaymentController;
use App\Http\Controllers\Admin\PaymentSettingController;
use App\Http\Controllers\Admin\PermissionController;
use App\Http\Controllers\Admin\ReviewController;
use App\Http\Controllers\Admin\RolesController;
use App\Http\Controllers\Admin\SearchController;
use App\Http\Controllers\Admin\ServiceCategoryController;
use App\Http\Controllers\Admin\SettingController;
use App\Http\Controllers\Admin\SettlementController;
use App\Http\Controllers\Admin\SmsProviderController;
use App\Http\Controllers\Admin\WalletDepositController;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Admin\PageController;
use App\Http\Controllers\Admin\PageSectionController;
use App\Http\Controllers\Admin\PageContactSubmissionController;
use App\Http\Controllers\Admin\PageImageController;

// Route::group(['middleware' => ''], function () {
Route::controller(DashboardController::class)->group(function () {
  Route::get('/dashboard',  'index')->name('dashboard');
});

Route::prefix('service-categories')
  ->name('service-categories.')
  ->controller(ServiceCategoryController::class)->group(function () {
    // دسته‌بندی خدمات
    Route::get('/',  'index')->name('index');
    Route::get('/create',  'create')->name('create');
    Route::post('/store',  'store')->name('store');
    Route::get('/{serviceCategory}/edit',  'edit')->name('edit');
    Route::put('/{serviceCategory}/update',  'update')->name('update');
    Route::delete('/{serviceCategory}/destroy',  'destroy')->name('destroy');
    Route::patch(
      'service-categories/{serviceCategory}/toggle-status',
      [ServiceCategoryController::class, 'toggleStatus']
    )->name('toggle-status');
  });
Route::prefix('/roles')
  ->name('role.')->controller(RolesController::class)->group(function () {
    Route::get('/',  'index')->name('list');
    Route::get('/create',  'create')->name('create');
    Route::post('/store',  'store')->name('store');
    Route::get('/{role}/edit',  'edit')->name('edit');
    Route::put('/{role}/update',  'update')->name('update');
    Route::delete('/{role}/destroy',  'destroy')->name('destroy');
  });

// permissions
Route::prefix('permissions')
  ->name('permissions.')->controller(PermissionController::class)
  ->group(function () {
    Route::get(
      '/search',
      'search'
    )->name('search');
  });
// admins list
Route::prefix('/admins')
  ->name('admins.')->controller(AdminController::class)->group(function () {
    Route::get('/', 'index')->name('list');
    Route::get('/create', 'create')->name('create');
    Route::post('/store', 'store')->name('store');
    Route::get('/{user:slug}/edit',  'edit')->name('edit');
    Route::put('/{user:slug}/update',  'update')->name('update');
    Route::delete('/{admin}/destroy',  'destroy')->name('destroy');

    Route::get('/online-status', [AdminController::class, 'onlineStatus'])
      ->name('online-status');
  });
// barbers list
Route::prefix('/barbers')
  ->name('barbers.')->controller(BarberController::class)->group(function () {
    Route::get('/', 'index')->name('list');
    Route::get('/{barber:slug}/detail',  'show')->name('show');
    Route::get('/create', 'create')->name('create');
    Route::post('/store', 'store')->name('store');
    Route::get('/{user:slug}/edit',  'edit')->name('edit');
    Route::put('/{user:slug}/update',  'update')->name('update');
    Route::delete('/{barber}/destroy',  'destroy')->name('destroy');

    Route::get('/online-status', 'onlineStatus')
      ->name('online-status');
  });

Route::prefix('bookings')
  ->name('bookings.')->controller(BarberBookingController::class)
  ->group(function () {
    Route::get('/', 'AllBookings')->name('all');
    Route::get('/{booking}/detail', 'showDetail')->name('show.detail');
    // رزروهای آرایشگر
    Route::get('/barber/{barber:slug}',  'index')
      ->name('index');
    Route::get('/{barber}/barber/{booking}',  'show')
      ->name('show');

    Route::delete('/barber/{barber}/cancel/{booking}',  'cancel')
      ->name('cancel');

    Route::patch('/{barber}/barbers/{booking}/complete', 'complete')->name('complete');
  });

Route::prefix('disputes')->controller(DisputeController::class)
  ->name('disputes.')
  ->group(function () {
    Route::get('/',  'index')
      ->name('index');

    Route::get('/{dispute}',  'show')
      ->name('show');

    Route::post('/{dispute}/resolve',  'resolve')
      ->name('resolve');

    Route::post('/{dispute}/request-response',  'requestResponse')
      ->name('request-response');
  });

// review
Route::prefix('reviews')
  ->name('reviews.')->controller(ReviewController::class)
  ->group(function () {
    Route::get('/', 'index')->name('index');
    Route::get('/{review:id}/show', 'show')->name('show');

    Route::patch('/{review:id}/approve', 'approve')->name('approve');
    Route::patch('/{review:id}/reject', 'reject')->name('reject');
    Route::delete('/{review}', 'destroy')->name('destroy');

    Route::patch('/{id}/restore', 'restore')->name('restore');
    Route::delete('/{id}/force-delete', 'forceDelete')->name('force-delete');
  });

// finances
// routes/web.php


Route::prefix('finance')->name('finance.')->group(function () {
  // داشبورد مالی
  Route::controller(FinanceController::class)->group(function () {
    Route::get('/',  'index')->name('index');
    // Route::get('/settlements/list', 'settlements')->name('settlements.index');
    // Route::get('/{settlement}/settlements/details', 'showSettlement')->name('settlements.show');

    // تراکنشها
    Route::get('/transactions', 'transactions')->name('transactions');

    // شارژها
    // Route::get('/deposits', 'deposits')->name('deposits');

    // گزارش درآمد
    Route::get('/revenue', 'revenue')->name('revenue');
  });

  // deposits
  Route::prefix('wallet/deposits')
    ->name('wallet.deposits.')
    ->controller(WalletDepositController::class)
    ->group(function () {
      Route::get('/', 'index')->name('index');
      // Route::get('/export', 'export')->name('export');
      Route::post('/', 'store')->name('store');
      Route::delete('/{transaction}', 'destroy')->name('destroy');
    });

  Route::prefix('payments')->name('payments.')->controller(PaymentController::class)->group(function () {
    Route::get('/',  'index')
      ->name('index');
    // Route::get('/payments/export',  'export')
    //   ->name('payments.export');
  });
  // تسویه ها
  Route::prefix('settlements')->name('settlements.')->controller(SettlementController::class)->group(function () {
    Route::get('/',  'index')->name('index');
    Route::get('/{settlement}',  'show')->name('show');
    Route::post('/{settlement}/process',  'process')->name('process');
    Route::post('/{settlement}/complete',  'complete')->name('complete');
    Route::post('/{settlement}/reject',  'reject')->name('reject');
    Route::post('/{settlement}/cancel',  'cancel')->name('cancel');
    Route::post('/bulk-process', 'bulkProcess')->name('bulk-process');
  });

  // Export CSV
  Route::prefix('export')->name('export.')->controller(FinanceExportController::class)->group(function () {
    Route::get('/revenue',  'revenueCsv')
      ->name('revenue');
    Route::get('/settlements',  'settlementsCsv')
      ->name('settlements');
    Route::get('/deposits',  'depositsCsv')
      ->name('deposits');
    Route::get('/transactions',  'transactionsCsv')
      ->name('transactions');
  });

  Route::prefix('commission')
    ->name('commission.')->controller(CommissionController::class)
    ->group(function () {

      Route::get('/', 'index')->name('index');
      Route::post('/default', 'updateDefault')->name('update-default');
      Route::post('/users/{user}', 'updateUserRate')->name('update-user');
      Route::delete('/users/{user}', 'removeUserRate')->name('remove-user');
    });
});

// banks
// routes/web.php


Route::prefix('banks')->name('banks.')->controller(BankController::class)->group(function () {
  Route::get('/',  'index')->name('index');
  Route::post('/',  'store')->name('store');
  Route::put('/{bank}',  'update')->name('update');
  Route::delete('/{bank}',  'destroy')->name('destroy');
  Route::patch('/{bank}/toggle',  'toggleStatus')->name('toggle');

  Route::get('/search', 'search')
    ->name('search');
});

// customers

Route::prefix('customers')->name('customers.')->controller(CustomerController::class)->group(function () {
  Route::get('/', 'index')->name('index');
  Route::get('/{customer}', 'show')->name('show');
  Route::patch('/{customer}/toggle', 'toggleStatus')->name('toggle');
  Route::patch('/{customer}/status', 'updateStatus')
    ->name('update-status');
});
// search
Route::prefix('/search')
  ->name('search.')->controller(SearchController::class)
  ->group(function () {
    Route::get('/users',  'UserSearch')
      ->name('users.search');
  });

Route::prefix('notifications')
  ->name('notifications.')
  ->controller(NotificationController::class)
  ->group(function () {
    Route::get('/', 'index')->name('index');
    Route::get('/{id}', 'show')->name('show');
    Route::patch('/{id}/read', 'markAsRead')->name('read');
    Route::patch('/mark-all-read', 'markAllAsRead')->name('read-all');
    Route::delete('/{id}', 'destroy')->name('destroy');
    Route::delete('/clear-read/delete', 'clearRead')->name('clear-read');
  });

Route::prefix('needs-attention')
  ->name('needs-attention.')
  ->controller(NeedsAttentionController::class)
  ->group(function () {
    Route::get('/', 'index')->name('index');
  });

// routes/admin.php
Route::prefix('payment-settings')
  ->name('payment-settings.')
  ->controller(PaymentSettingController::class)
  ->group(function () {
    Route::get('/', 'index')->name('index');
    Route::get('/{gateway}', 'show')->name('show');
    Route::patch('/{gateway}', 'update')->name('update');
    Route::patch('/{gateway}/toggle', 'toggle')->name('toggle');
    Route::post('/{gateway}/test', 'testConnection')->name('test');
  });

Route::prefix('settings')
  ->name('settings.')
  ->controller(SettingController::class)
  ->group(function () {
    Route::get('/', 'index')->name('index');
    Route::patch('/', 'update')->name('update');
    Route::post('/logo', 'uploadLogo')->name('upload-logo');
    Route::post('/favicon', 'uploadFavicon')->name('upload-favicon');
  });

Route::prefix('sms-providers')
  ->name('sms-providers.')
  ->controller(SmsProviderController::class)
  ->group(function () {
    Route::get('/', 'index')->name('index');

    Route::post('/', 'store')->name('store');

    Route::put('/{smsProvider}', 'update')->name('update');

    Route::delete('/{smsProvider}', 'destroy')->name('destroy');

    Route::patch('/{smsProvider}/toggle', 'toggle')->name('toggle');

    Route::patch('/{smsProvider}/primary', 'setPrimary')->name('primary');
  });

/*
|--------------------------------------------------------------------------
| Page Builder - مدیریت صفحات سایت
|--------------------------------------------------------------------------
*/

Route::prefix('pages')->name('pages.')->group(function () {

  // فهرست صفحات
  Route::get('/', [PageController::class, 'index'])
    ->name('index')->middleware('permission:pages-list');

  // ایجاد صفحه
  Route::get('/create', [PageController::class, 'create'])
    ->name('create')->middleware('permission:pages-create');

  Route::post('/', [PageController::class, 'store'])
    ->name('store')
    ->middleware('permission:pages-create');

  Route::post(
    '/pages/{page}/images',
    [PageImageController::class, 'store']
  )->name('images.upload');

  // ویرایش صفحه
  Route::get('/{page}/edit', [PageController::class, 'edit'])
    ->name('edit')
    ->middleware('permission:pages-edit');

  Route::put('/{page}', [PageController::class, 'update'])
    ->name('update')
    ->middleware('permission:pages-edit');

  // پیش‌نمایش صفحه
  Route::get('/{page}/preview', [PageController::class, 'preview'])
    ->name('preview')
    ->middleware('permission:pages-preview');

  // صفحه طراحی محتوای صفحه
  Route::get('/{page}/builder', [PageController::class, 'builder'])
    ->name('builder')
    ->middleware('permission:pages-edit');

  // ذخیره بلوک‌های صفحه
  Route::put('/{page}/sections', [PageSectionController::class, 'update'])
    ->name('sections.update')
    ->middleware('permission:pages-edit');

  // انتشار صفحه
  Route::post('/{page}/publish', [PageController::class, 'publish'])
    ->name('publish')
    ->middleware('permission:pages-publish');

  // لغو انتشار صفحه
  Route::post('/{page}/unpublish', [PageController::class, 'unpublish'])
    ->name('unpublish')
    ->middleware('permission:pages-publish');

  // حذف صفحه
  Route::delete('/{page}', [PageController::class, 'destroy'])
    ->name('destroy')
    ->middleware('permission:pages-delete');

  Route::delete('/{page}/sections/{section}', [
    PageSectionController::class,
    'destroy'
  ])->name('sections.destroy');
});


/*
|--------------------------------------------------------------------------
| Page Builder - پیام‌های فرم تماس
|--------------------------------------------------------------------------
*/

Route::prefix('page-contact-submissions')
  ->name('page-contact-submissions.')
  ->group(function () {
    Route::get('/', [PageContactSubmissionController::class, 'index'])
      ->middleware('permission:pages-messages-list')
      ->name('index');

    Route::get('/{submission}', [PageContactSubmissionController::class, 'show'])
      ->middleware('permission:pages-messages-view')
      ->name('show');

    Route::put('/{submission}', [PageContactSubmissionController::class, 'update'])
      ->middleware('permission:pages-messages-update')
      ->name('update');

    Route::delete('/{submission}', [PageContactSubmissionController::class, 'destroy'])
      ->middleware('permission:pages-messages-delete')
      ->name('destroy');
  });
