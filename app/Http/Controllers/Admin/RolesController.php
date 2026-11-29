<?php

namespace App\Http\Controllers\Admin;

use App\Enums\Casts\LogsStatus;
use App\Enums\Casts\Permissions;
use App\Http\Controllers\Controller;
use App\Supports\StickyAlert;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Session;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RolesController extends Controller
{
    protected function getPermissions()
    {
        return Permission::all();
    }
    private function validationRules(): array
    {
        return [
            'role' => ['required', 'unique:roles,name', 'max:250'],
            'permissions' => ['required', 'array', Rule::in($this->getPermissions()->pluck('id')->toArray())],
        ];
    }

    /**
     * اعمال فیلتر جستجو روی کوئری
     */
    private function applySearch($query, string $search): void
    {
        // تبدیل جستجوی فارسی به کلیدهای انگلیسی دسترسی‌ها
        $matchedPermissionKeys = search_permission_keys($search);

        $query->where(function ($q) use ($search, $matchedPermissionKeys) {
            // جستجو در نام و توضیحات نقش
            $q->where('name', 'like', "%{$search}%");

            // جستجو در دسترسی‌ها
            $q->orWhereHas('permissions', function ($permQuery) use ($search, $matchedPermissionKeys) {
                $permQuery->where(function ($inner) use ($search, $matchedPermissionKeys) {
                    // الف) جستجوی مستقیم در نام انگلیسی
                    $inner->where('name', 'like', "%{$search}%");

                    // ب) جستجو با کلیدهای مطابق ترجمه فارسی
                    if (!empty($matchedPermissionKeys)) {
                        $inner->orWhereIn('name', $matchedPermissionKeys);
                    }
                });
            });
        });
    }
    public function index(Request $request)
    {
        $query = Role::with('permissions');

        // ============ جستجو ============
        if ($search = trim($request->input('search', ''))) {
            $this->applySearch($query, $search);
        }

        $roles = $query->latest()->paginate(20)->withQueryString();

        $roles->getCollection()->transform(function ($role) {
            return [
                'id' => $role->id,
                'name' => $role->name,
                'guard_name' => $role->guard_name,

                'permissions' => $role->permissions->map(function ($permission) {
                    return [
                        'id' => $permission->id,
                        'name' => $permission->name,
                        'label' => __($permission->name),
                    ];
                })->values(),

                'created_at' => $role->created_at,
                'updated_at' => $role->updated_at,
            ];
        });

        $context = [
            'title' => 'لیست نقش ها',
            'roles' => $roles,
            'scope' => ['rodles', 'rolfe-list'],
        ];

        return Inertia::render('Admin/Roles/Index', $context);
    }
    public function create()
    {
        $permissions = Permission::query()
            ->where('guard_name', 'web')
            ->orderBy('name')
            ->get()
            ->map(function ($permission) {
                return [
                    'value' => (string) $permission->id,
                    'label' => $permission->description
                        ?: __($permission->name),
                    'name' => $permission->name,
                ];
            })
            ->values();

        return Inertia::render('Admin/Roles/Create', [
            'title' => __('roles.create'),
            'permissions' => $permissions,
            'scope' => ['roles', 'role-create'],
        ]);
    }

    public function store(Request $request)
    {

        $validated = $request->validate($this->validationRules());
        try {
            DB::transaction(function () use ($validated) {

                $permissionIds = $validated['permissions'] ?? [];

                // دریافت و بررسی دسترسی‌ها
                $permissions = Permission::query()
                    ->where('guard_name', 'web')
                    ->whereIn('id', $permissionIds)
                    ->get();

                if ($permissions->count() !== count(array_unique($permissionIds))) {
                    throw \Illuminate\Validation\ValidationException::withMessages([
                        'permissions' => 'یک یا چند دسترسی انتخاب‌شده معتبر نیست.',
                    ]);
                }

                // ایجاد نقش
                $role = Role::create([
                    'name' => $validated['role'],
                    'guard_name' => 'web',
                ]);

                // تخصیص دسترسی‌ها
                $role->syncPermissions($permissions);

                // ثبت لاگ
                (new \App\Models\Log())->storeLog(
                    $role->id,
                    LogsStatus::store->value . ' نقش ',
                    LogsStatus::store->value
                );
            });

            StickyAlert::toast(
                'نقش با موفقیت ایجاد شد.',
                'success'
            );

            return to_route('admin.role.list');
        } catch (\Illuminate\Validation\ValidationException $e) {
            throw $e;
        } catch (\Throwable $e) {

            report($e);

            StickyAlert::alert(
                'در ایجاد نقش مشکلی به وجود آمد.',
                'error'
            );

            return back()->withInput();
        }
    }

    public function edit(Role $role)
    {
        $role->load('permissions');

        // دسترسی‌های اختصاص داده شده به نقش
        $assignedPermissions = $role->permissions
            ->map(function ($permission) {
                return [
                    'value' => (string) $permission->id,
                    'label' => $permission->description
                        ?: __($permission->name),
                    'name' => $permission->name,
                ];
            })
            ->values();

        // شناسه دسترسی‌های فعلی نقش
        $assignedPermissionIds = $role->permissions
            ->pluck('id')
            ->toArray();

        // دسترسی‌هایی که هنوز به این نقش اختصاص داده نشده‌اند
        $availablePermissions = Permission::query()
            ->where('guard_name', $role->guard_name)
            ->whereNotIn('id', $assignedPermissionIds)
            ->orderBy('name')
            ->get()
            ->map(function ($permission) {
                return [
                    'value' => (string) $permission->id,
                    'label' => $permission->description
                        ?: __($permission->name),
                    'name' => $permission->name,
                ];
            })
            ->values();

        return Inertia::render('Admin/Roles/Edit', [
            'title' => 'ویرایش نقش',

            'role' => [
                'id' => $role->id,
                'name' => $role->name,
                'guard_name' => $role->guard_name,
            ],

            'assignedPermissions' => $assignedPermissions,
            'availablePermissions' => $availablePermissions,

            'scope' => ['roles', 'role-edit'],
        ]);
    }

    private function humanizePermission($name)
    {
        // جدا کردن با نقطه و تبدیل به حروف بزرگ
        $parts = explode('.', $name);
        $humanized = array_map(function ($part) {
            return ucfirst(str_replace('_', ' ', $part));
        }, $parts);

        return implode(' - ', $humanized);
    }
    public function update(Request $request, Role $role)
    {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('roles', 'name')
                    ->ignore($role->id)
                    ->where('guard_name', $role->guard_name),
            ],

            'permissions' => [
                'present',
                'array',
            ],

            'permissions.*' => [
                'required',
                'integer',
                'distinct',
                Rule::in(
                    $this->getPermissions()
                        ->where('guard_name', $role->guard_name)
                        ->pluck('id')
                        ->toArray()
                ),
            ],
        ], [
            'name.required' => 'نام نقش الزامی است.',
            'name.unique' => 'این نام نقش قبلاً ثبت شده است.',
            'permissions.present' => 'اطلاعات دسترسی‌ها ارسال نشده است.',
            'permissions.array' => 'ساختار دسترسی‌ها معتبر نیست.',
            'permissions.*.required' => 'شناسه دسترسی معتبر نیست.',
            'permissions.*.integer' => 'شناسه دسترسی باید عددی باشد.',
            'permissions.*.distinct' => 'یک دسترسی را نمی‌توانید چند بار انتخاب کنید.',
            'permissions.*.in' => 'یکی از دسترسی‌های انتخاب‌شده معتبر نیست.',
        ]);

        try {
            DB::transaction(function () use ($validated, $role) {

                $permissionIds = $validated['permissions'];

                // دریافت دسترسی‌های معتبر مربوط به Guard نقش
                $permissions = Permission::query()
                    ->where('guard_name', $role->guard_name)
                    ->whereIn('id', $permissionIds)
                    ->get();

                if ($permissions->count() !== count($permissionIds)) {
                    throw \Illuminate\Validation\ValidationException::withMessages([
                        'permissions' => 'یک یا چند دسترسی انتخاب‌شده معتبر نیست.',
                    ]);
                }

                // ویرایش نام نقش
                $role->update([
                    'name' => $validated['name'],
                ]);

                // همگام‌سازی دسترسی‌ها
                $role->syncPermissions($permissions);

                // ثبت لاگ
                (new \App\Models\Log())->storeLog(
                    $role->id,
                    LogsStatus::edit->value . ' نقش ',
                    LogsStatus::edit->value
                );
            });

            StickyAlert::toast(
                'نقش با موفقیت ویرایش شد.',
                'success'
            );

            return to_route('admin.role.list');
        } catch (\Illuminate\Validation\ValidationException $e) {
            throw $e;
        } catch (\Throwable $e) {

            report($e);

            StickyAlert::alert(
                'در ویرایش نقش مشکلی به وجود آمد.',
                'error'
            );

            return back()->withInput();
        }
    }
    public function destroy(Role $role)
    {
        $delete = $role->delete();
        if ($delete) {
            (new \App\Models\Log())->storeLog($role->id, LogsStatus::delete->value . ' نقش ', LogsStatus::delete->value);
            return  StickyAlert::toast(
                'نقش با موفقیت حذف شد.',
                'success'
            );
        } else {
            return   StickyAlert::alert(
                'مشکلی وجود دارد.',
                'error'
            );
        }
    }
}
