import React, { useMemo } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import Layout from "../Layouts/Layout";
import Select2 from "../Components/Select2";
import "./Assets/css/Edit.css";
import {
    ArrowRight,
    Save,
    AlertCircle,
    Edit3,
    Shield,
    X,
    Plus,
} from "lucide-react";

export default function Edit({
    auth,
    role,
    assignedPermissions = [],
    availablePermissions = [],
    scope,
}) {
    // تبدیل دسترسی‌ها به ساختار استاندارد Select2
    const allPermissionOptions = useMemo(() => {
        const permissions = [...assignedPermissions, ...availablePermissions];

        return permissions.map((permission) => ({
            value: String(permission.value ?? permission.id),
            label: permission.label ?? permission.name,
            name: permission.name,
        }));
    }, [assignedPermissions, availablePermissions]);

    const { data, setData, put, processing, errors } = useForm({
        name: role.name ?? "",
        permissions: assignedPermissions.map((permission) =>
            String(permission.value ?? permission.id),
        ),
    });

    // دسترسی‌هایی که در حال حاضر به نقش اختصاص داده شده‌اند
    const selectedPermissions = useMemo(() => {
        const selectedIds = new Set(data.permissions.map(String));

        return allPermissionOptions.filter((permission) =>
            selectedIds.has(permission.value),
        );
    }, [allPermissionOptions, data.permissions]);

    // دسترسی‌هایی که هنوز به نقش اختصاص داده نشده‌اند
    const remainingPermissions = useMemo(() => {
        const selectedIds = new Set(data.permissions.map((id) => String(id)));

        return allPermissionOptions.filter(
            (permission) => !selectedIds.has(String(permission.value)),
        );
    }, [allPermissionOptions, data.permissions]);

    // افزودن دسترسی جدید
    const handleAddPermissions = (values) => {
        const selectedIds = (values ?? []).map((item) =>
            String(typeof item === "object" ? item.value : item),
        );

        if (!selectedIds.length) return;

        setData("permissions", [
            ...new Set([...data.permissions, ...selectedIds]),
        ]);
    };

    // حذف یک دسترسی از نقش
    const handleRemovePermission = (permissionId) => {
        const id = String(permissionId);

        setData(
            "permissions",
            data.permissions.filter((permission) => String(permission) !== id),
        );
    };

    // حذف تمام دسترسی‌ها
    const handleClearAll = () => {
        setData("permissions", []);
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        put(route("admin.role.update", role.id));
    };

    return (
        <Layout>
            <Head title={`ویرایش نقش: ${role.name}`} />

            <div className="center-column">
                {/* Header */}
                <div className="roles-page-header">
                    <div>
                        <h1 className="page-title">ویرایش نقش: {role.name}</h1>
                    </div>

                    <Link href="/admin/roles" className="back-btn">
                        <ArrowRight size={20} />
                        <span>بازگشت به لیست نقش‌ها</span>
                    </Link>
                </div>

                <div className="form-card">
                    {/* Card Header */}
                    <div className="form-card-header">
                        <div
                            className="form-icon-box"
                            style={{
                                backgroundColor: "#eff6ff",
                                color: "#3b82f6",
                            }}
                        >
                            <Edit3 size={24} />
                        </div>

                        <div>
                            <h2 className="form-card-title">
                                ویرایش اطلاعات نقش
                            </h2>

                            <p className="form-card-subtitle">
                                نام و دسترسی‌های نقش را می‌توانید تغییر دهید.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="form-body">
                        {/* نام نقش */}
                        <div className="form-group">
                            <label htmlFor="name" className="form-label">
                                نام نقش <span className="required">*</span>
                            </label>

                            <input
                                id="name"
                                type="text"
                                className={`form-input ${
                                    errors.name ? "error" : ""
                                }`}
                                value={data.name}
                                onChange={(e) =>
                                    setData("name", e.target.value)
                                }
                                placeholder="مثلاً: مدیر سیستم"
                                autoFocus
                            />

                            {errors.name && (
                                <div className="form-error">
                                    <AlertCircle size={14} />
                                    <span>{errors.name}</span>
                                </div>
                            )}
                        </div>

                        {/* مدیریت دسترسی‌ها */}
                        <div className="form-group">
                            <div className="permissions-label-wrapper">
                                <label className="form-label">
                                    <Shield size={16} />
                                    دسترسی‌های نقش
                                    <span className="form-hint">
                                        ({selectedPermissions.length} دسترسی
                                        انتخاب شده)
                                    </span>
                                </label>

                                {selectedPermissions.length > 0 && (
                                    <div className="permission-shortcuts">
                                        <button
                                            type="button"
                                            className="shortcut-btn danger"
                                            onClick={handleClearAll}
                                        >
                                            <X size={14} />
                                            حذف همه
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* دسترسی‌های فعلی */}
                            <div className="assigned-permissions-section">
                                <div className="assigned-permissions-header">
                                    <div>
                                        <h4>دسترسی‌های اختصاص داده شده</h4>
                                        <span>
                                            برای حذف هر دسترسی روی ضربدر آن کلیک
                                            کنید.
                                        </span>
                                    </div>

                                    <span className="assigned-permissions-count">
                                        {selectedPermissions.length}
                                    </span>
                                </div>

                                {selectedPermissions.length > 0 ? (
                                    <div className="assigned-permissions-list">
                                        {selectedPermissions.map(
                                            (permission) => (
                                                <div
                                                    key={permission.value}
                                                    className="assigned-permission-item"
                                                >
                                                    <div className="assigned-permission-info">
                                                        <Shield size={15} />
                                                        <span>
                                                            {permission.label}
                                                        </span>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        className="remove-permission-btn"
                                                        onClick={() =>
                                                            handleRemovePermission(
                                                                permission.value,
                                                            )
                                                        }
                                                        title="حذف دسترسی"
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                ) : (
                                    <div className="empty-permissions">
                                        <Shield size={24} />
                                        <span>
                                            هنوز هیچ دسترسی‌ای به این نقش اختصاص
                                            داده نشده است.
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* افزودن دسترسی جدید */}
                            <div className="add-permissions-section">
                                <div className="add-permissions-title">
                                    <Plus size={17} />

                                    <div>
                                        <h4>افزودن دسترسی جدید</h4>
                                        <span>
                                            فقط دسترسی‌هایی نمایش داده می‌شوند
                                            که هنوز به این نقش اختصاص داده
                                            نشده‌اند.
                                        </span>
                                    </div>
                                </div>

                                <Select2
                                    useInitialOptionsAsFallback={true}
                                    isAsync={false}
                                    initialOptions={remainingPermissions}
                                    value={[]}
                                    onChange={handleAddPermissions}
                                    placeholder="جستجو و انتخاب دسترسی برای افزودن..."
                                    isMulti={true}
                                    isSearchable={true}
                                    isClearable={true}
                                    closeMenuOnSelect={false}
                                    noOptionsMessage="دسترسی جدیدی برای افزودن وجود ندارد"
                                />
                            </div>

                            {errors.permissions && (
                                <div className="form-error">
                                    <AlertCircle size={14} />
                                    <span>{errors.permissions}</span>
                                </div>
                            )}

                            <div className="permissions-help">
                                <p>
                                    <strong>راهنما:</strong>
                                    برای افزودن دسترسی، آن را در قسمت جستجو
                                    انتخاب کنید. دسترسی‌های اضافه‌شده در قسمت
                                    بالایی نمایش داده می‌شوند. برای حذف هر
                                    دسترسی نیز از دکمه ضربدر استفاده کنید.
                                </p>
                            </div>
                        </div>

                        {/* دکمه‌ها */}
                        <div className="form-actions">
                            <Link href="/admin/roles" className="btn-outline">
                                انصراف
                            </Link>

                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={processing}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.5rem",
                                    justifyContent: "center",
                                }}
                            >
                                {processing ? (
                                    <>
                                        <span className="spinner"></span>
                                        در حال ذخیره...
                                    </>
                                ) : (
                                    <>
                                        <Save size={18} />
                                        ذخیره تغییرات
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
}
