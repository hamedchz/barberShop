import React, { useMemo } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import Layout from "../Layouts/Layout";
import Select2 from "../Components/Select2";
import { ArrowRight, Save, Shield, AlertCircle } from "lucide-react";

export default function Create({ auth, permissions = [], scope }) {
    const { data, setData, post, processing, errors } = useForm({
        role: "",
        permissions: [],
    });

    // تبدیل دسترسی‌ها به ساختار مورد نیاز Select2
    const permissionOptions = useMemo(() => {
        return permissions.map((permission) => ({
            value: String(permission.value ?? permission.id),
            label:
                permission.label ?? permission.description ?? permission.name,
            name: permission.name,
        }));
    }, [permissions]);

    // شناسه دسترسی‌های انتخاب‌شده
    const selectedPermissions = useMemo(() => {
        return (data.permissions ?? []).map(String);
    }, [data.permissions]);

    // مدیریت انتخاب دسترسی‌ها
    const handlePermissionsChange = (values) => {
        const selectedIds = (values ?? []).map((item) =>
            String(typeof item === "object" ? (item.value ?? item.id) : item),
        );

        setData("permissions", [...new Set(selectedIds)]);
    };

    // ارسال فرم
    const handleSubmit = (e) => {
        e.preventDefault();

        post(route("admin.role.store"));
    };

    return (
        <Layout>
            <Head title="ایجاد نقش جدید" />

            <div className="center-column">
                <div className="roles-page-header">
                    <div>
                        <h1 className="page-title">ایجاد نقش جدید</h1>
                    </div>

                    <Link href="/admin/roles" className="back-btn">
                        <ArrowRight size={20} />
                        <span>بازگشت به لیست نقش‌ها</span>
                    </Link>
                </div>

                <div className="form-card">
                    <div className="form-card-header">
                        <div className="form-icon-box">
                            <Shield size={24} />
                        </div>

                        <div>
                            <h2 className="form-card-title">اطلاعات نقش</h2>

                            <p className="form-card-subtitle">
                                نام نقش و دسترسی‌های مورد نظر را انتخاب کنید.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="form-body">
                        {/* نام نقش */}
                        <div className="form-group">
                            <label htmlFor="name" className="form-label">
                                نام نقش
                                <span className="required">*</span>
                            </label>
                            <input
                                id="role"
                                name="role"
                                type="text"
                                className={`form-input ${errors.role ? "error" : ""}`}
                                value={data.role}
                                onChange={(e) =>
                                    setData("role", e.target.value)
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

                        {/* دسترسی‌ها */}
                        <div className="form-group">
                            <label htmlFor="permissions" className="form-label">
                                دسترسی‌ها
                                <span className="form-hint">
                                    (می‌توانید چند مورد را انتخاب کنید)
                                </span>
                            </label>

                            <Select2
                                isAsync={true}
                                asyncUrl={route("admin.permissions.search")}
                                asyncMethod="GET"
                                asyncParams={{ limit: 20 }}
                                asyncDelay={400}
                                initialOptions={permissionOptions}
                                value={selectedPermissions}
                                onChange={handlePermissionsChange}
                                placeholder="جستجو و انتخاب دسترسی‌ها..."
                                isMulti={true}
                                isSearchable={true}
                                isClearable={true}
                                closeMenuOnSelect={false}
                                noOptionsMessage="دسترسی‌ای یافت نشد"
                            />

                            {errors.permissions && (
                                <div className="form-error">
                                    <AlertCircle size={14} />
                                    <span>{errors.permissions}</span>
                                </div>
                            )}

                            <p className="form-help-text">
                                {data.permissions.length} دسترسی انتخاب شده است.
                            </p>
                        </div>

                        {/* عملیات */}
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
                                        ذخیره نقش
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
