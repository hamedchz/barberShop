import { React, useState } from "react";
import { Head, Link, router, useForm } from "@inertiajs/react";
import Layout from "../Layouts/Layout";
import "../Assets/css/Finance.css";
import "./Assets/css/ContactSubmissions.css";
import ConfirmModal from "../Components/ConfirmModal";
import {
    ArrowRight,
    User,
    Phone,
    Mail,
    CalendarDays,
    MessageSquareText,
    FileText,
    Save,
    Trash2,
    CheckCircle2,
    Clock3,
    XCircle,
    Inbox,
    ExternalLink,
} from "lucide-react";

import { toPersianNumber } from "../../../utils/persianNumbers";
import { formatFullDateTime } from "../../../utils/dateHelpers";

const statusOptions = [
    { value: "new", label: "جدید" },
    { value: "read", label: "خوانده‌شده" },
    { value: "answered", label: "پاسخ‌داده‌شده" },
    { value: "closed", label: "بسته‌شده" },
];

const statusConfig = {
    new: { label: "جدید", className: "new", icon: Inbox },
    read: { label: "خوانده‌شده", className: "read", icon: Clock3 },
    answered: {
        label: "پاسخ‌داده‌شده",
        className: "answered",
        icon: CheckCircle2,
    },
    closed: { label: "بسته‌شده", className: "closed", icon: XCircle },
};

export default function PageContactSubmissionsShow({
    submission,
    canUpdate = true,
    canDelete = false,
}) {
    const { data, setData, put, processing, errors } = useForm({
        status: submission.status || "new",
        admin_note: submission.admin_note || "",
    });

    const status = statusConfig[submission.status] || statusConfig.new;
    const StatusIcon = status.icon;

    const submit = (e) => {
        e.preventDefault();

        put(route("admin.page-contact-submissions.update", submission.id), {
            preserveScroll: true,
        });
    };

    const [deleteModal, setDeleteModal] = useState({
        isOpen: false,
        submission: null,
        isLoading: false,
    });
    const setArchive = (archive) => {
        applyFilters(activeStatus, search, archive);
    };
    const openDeleteModal = () => {
        setDeleteModal({
            isOpen: true,
            submission,
            isLoading: false,
        });
    };

    const closeDeleteModal = () => {
        if (deleteModal.isLoading) return;

        setDeleteModal({
            isOpen: false,
            submission: null,
            isLoading: false,
        });
    };

    const handleConfirmDelete = () => {
        if (!deleteModal.submission || deleteModal.isLoading) return;

        setDeleteModal((prev) => ({
            ...prev,
            isLoading: true,
        }));

        router.delete(
            route(
                "admin.page-contact-submissions.destroy",
                deleteModal.submission.id,
            ),
            {
                preserveScroll: true,
                onFinish: () => {
                    setDeleteModal({
                        isOpen: false,
                        submission: null,
                        isLoading: false,
                    });
                },
            },
        );
    };

    return (
        <Layout>
            <Head title={`پیام ${submission.name}`} />

            <div className="admin-finance-page contact-submissions-page">
                {/* Header */}
                <div className="finance-header">
                    <div className="finance-header-content">
                        <div className="finance-header-icon contact-header-icon">
                            <MessageSquareText size={27} />
                        </div>

                        <div>
                            <h1>جزئیات پیام</h1>
                            <p>مشاهده و مدیریت پیام ارسال‌شده توسط کاربر</p>
                        </div>
                    </div>

                    <div className="finance-header-actions">
                        <Link
                            href={route("admin.page-contact-submissions.index")}
                            className="btn-secondary"
                        >
                            <ArrowRight size={15} />
                            بازگشت به پیام‌ها
                        </Link>
                    </div>
                </div>

                <div className="contact-detail-grid">
                    {/* Message */}
                    <div className="finance-card contact-detail-main">
                        <div className="finance-card-header">
                            <div className="card-icon-box blue">
                                <MessageSquareText size={20} />
                            </div>

                            <h2>متن پیام</h2>

                            <span
                                className={`contact-status-badge ${status.className}`}
                            >
                                <StatusIcon size={13} />
                                {status.label}
                            </span>
                        </div>

                        <div className="contact-detail-body">
                            <div className="contact-detail-subject">
                                <span>موضوع پیام</span>
                                <h3>{submission.subject || "بدون موضوع"}</h3>
                            </div>

                            <div className="contact-detail-message">
                                {submission.message}
                            </div>

                            <div className="contact-detail-date">
                                <CalendarDays size={15} />
                                <span>تاریخ ارسال:</span>
                                <strong>
                                    {formatFullDateTime(submission.created_at)}
                                </strong>
                            </div>
                        </div>

                        {submission.page && (
                            <div className="contact-origin-info">
                                <FileText size={16} />
                                <span>صفحه مبدأ:</span>
                                <strong>{submission.page.title}</strong>
                            </div>
                        )}
                    </div>

                    {/* Sender */}
                    <div className="finance-card contact-sender-card">
                        <div className="finance-card-header">
                            <div className="card-icon-box purple">
                                <User size={20} />
                            </div>
                            <h2>اطلاعات فرستنده</h2>
                        </div>

                        <div className="contact-sender-info">
                            <div className="contact-sender-name">
                                <div className="contact-sender-avatar">
                                    <User size={24} />
                                </div>

                                <div>
                                    <strong>{submission.name}</strong>
                                    <span>فرستنده پیام</span>
                                </div>
                            </div>

                            <div className="contact-sender-item">
                                <Phone size={17} />
                                <div>
                                    <span>شماره تماس</span>
                                    <strong dir="ltr">
                                        {submission.phone}
                                    </strong>
                                </div>

                                {submission.phone && (
                                    <a
                                        href={`tel:${submission.phone}`}
                                        title="تماس"
                                    >
                                        <ExternalLink size={15} />
                                    </a>
                                )}
                            </div>

                            {submission.email && (
                                <div className="contact-sender-item">
                                    <Mail size={17} />
                                    <div>
                                        <span>ایمیل</span>
                                        <strong>{submission.email}</strong>
                                    </div>

                                    <a
                                        href={`mailto:${submission.email}`}
                                        title="ارسال ایمیل"
                                    >
                                        <ExternalLink size={15} />
                                    </a>
                                </div>
                            )}

                            {submission.user && (
                                <div className="contact-sender-registered">
                                    <CheckCircle2 size={15} />
                                    این پیام توسط کاربر عضو سایت ارسال شده است.
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Management */}
                    <div className="finance-card contact-management-card">
                        <div className="finance-card-header">
                            <div className="card-icon-box green">
                                <Save size={20} />
                            </div>
                            <h2>مدیریت پیام</h2>
                        </div>

                        {canUpdate ? (
                            <form onSubmit={submit}>
                                <div className="contact-management-form">
                                    <div className="contact-form-group">
                                        <label htmlFor="contact-status">
                                            وضعیت پیام
                                        </label>

                                        <select
                                            id="contact-status"
                                            value={data.status}
                                            onChange={(e) =>
                                                setData(
                                                    "status",
                                                    e.target.value,
                                                )
                                            }
                                        >
                                            {statusOptions.map((option) => (
                                                <option
                                                    key={option.value}
                                                    value={option.value}
                                                >
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>

                                        {errors.status && (
                                            <small className="contact-form-error">
                                                {errors.status}
                                            </small>
                                        )}
                                    </div>

                                    <div className="contact-form-group">
                                        <label htmlFor="contact-admin-note">
                                            یادداشت داخلی مدیر
                                        </label>

                                        <textarea
                                            id="contact-admin-note"
                                            rows={5}
                                            value={data.admin_note}
                                            onChange={(e) =>
                                                setData(
                                                    "admin_note",
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="یادداشت‌های مربوط به پیگیری این پیام..."
                                        />

                                        <small>
                                            این یادداشت فقط برای مدیران قابل
                                            مشاهده است.
                                        </small>

                                        {errors.admin_note && (
                                            <small className="contact-form-error">
                                                {errors.admin_note}
                                            </small>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        className="btn-primary contact-save-button"
                                        disabled={processing}
                                    >
                                        <Save size={16} />
                                        {processing
                                            ? "در حال ذخیره..."
                                            : "ذخیره تغییرات"}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="contact-readonly-note">
                                شما دسترسی تغییر وضعیت یا یادداشت این پیام را
                                ندارید.
                            </div>
                        )}
                    </div>
                </div>

                {canDelete && (
                    <div className="contact-delete-area">
                        <button
                            type="button"
                            className="contact-delete-btn"
                            onClick={openDeleteModal}
                            disabled={deleteModal.isLoading}
                        >
                            <Trash2 size={16} />
                            <span>حذف پیام</span>
                        </button>
                    </div>
                )}
            </div>

            <ConfirmModal
                isOpen={deleteModal.isOpen}
                onClose={closeDeleteModal}
                onConfirm={handleConfirmDelete}
                title="حذف پیام تماس با ما"
                message={
                    deleteModal.submission
                        ? `آیا از حذف پیام ارسال‌شده توسط «${deleteModal.submission.name}» مطمئن هستید؟ این عملیات قابل بازگشت نیست.`
                        : ""
                }
                confirmText="بله، حذف کن"
                cancelText="انصراف"
                type="danger"
                isLoading={deleteModal.isLoading}
            />
        </Layout>
    );
}
