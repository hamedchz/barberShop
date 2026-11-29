import React, { useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import Layout from "../Layouts/Layout";
import Pagination from "../Components/Pagination";
import "../Assets/css/Finance.css";
import "./Assets/css/ContactSubmissions.css";
import SearchComponent from "../../../Components/Search";

import {
    MessageSquareText,
    Search,
    RefreshCw,
    Eye,
    Phone,
    Mail,
    CalendarDays,
    CheckCircle2,
    Clock3,
    MessageCircle,
    XCircle,
    Inbox,
    ChevronLeft,
    User,
    Archive,
} from "lucide-react";

import { toPersianNumber } from "../../../utils/persianNumbers";
import { formatFullDateTime } from "../../../utils/dateHelpers";

const statusConfig = {
    new: {
        label: "جدید",
        icon: Inbox,
        className: "new",
    },
    read: {
        label: "خوانده‌شده",
        icon: Eye,
        className: "read",
    },
    answered: {
        label: "پاسخ‌داده‌شده",
        icon: CheckCircle2,
        className: "answered",
    },
    closed: {
        label: "بسته‌شده",
        icon: XCircle,
        className: "closed",
    },
};

export default function PageContactSubmissionsIndex({
    items = [],
    stats = {},
    filters = {},
    pagination = {},
}) {
    const [search, setSearch] = useState(filters.search || "");
    const [isSearching, setIsSearching] = useState(false);

    const activeStatus = filters.status || "all";
    const activeArchive = filters.archive || "active";

    const applyFilters = (
        status = activeStatus,
        searchValue = search,
        archive = activeArchive,
    ) => {
        router.get(
            route("admin.page-contact-submissions.index"),
            {
                search: searchValue,
                status,
                archive,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                onStart: () => setIsSearching(true),
                onFinish: () => setIsSearching(false),
            },
        );
    };

    const handleSearch = (value = search) => {
        applyFilters(activeStatus, value, activeArchive);
    };

    const setStatus = (status) => {
        applyFilters(status, search, activeArchive);
    };

    const setArchive = (archive) => {
        applyFilters(activeStatus, search, archive);
    };

    const clearFilters = () => {
        setSearch("");
        applyFilters("all", "", activeArchive);
    };

    return (
        <Layout>
            <Head title="پیام‌های تماس با ما" />

            <div className="admin-finance-page contact-submissions-page">
                {/* Header */}
                <div className="finance-header">
                    <div className="finance-header-content">
                        <div className="finance-header-icon contact-header-icon">
                            <MessageSquareText size={27} />
                        </div>

                        <div>
                            <h1>پیام‌های تماس با ما</h1>
                            <p>
                                مدیریت پیام‌ها و درخواست‌های ارسال‌شده توسط
                                کاربران
                            </p>
                        </div>
                    </div>

                    <div className="finance-header-actions">
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() =>
                                router.reload({
                                    only: ["items", "stats", "pagination"],
                                })
                            }
                        >
                            <RefreshCw size={14} />
                            بروزرسانی
                        </button>
                    </div>
                </div>

                {/* Statistics */}
                <div className="finance-stats-wrapper">
                    <div className="finance-stats-grid contact-stats-grid">
                        <div className="finance-stat-card blue">
                            <div className="stat-icon-box">
                                <Inbox size={21} />
                            </div>
                            <div className="stat-content">
                                <span className="stat-label">کل پیام‌ها</span>
                                <span className="stat-value">
                                    {toPersianNumber(stats.total ?? 0)}
                                    <span className="stat-currency">پیام</span>
                                </span>
                            </div>
                        </div>

                        <div className="finance-stat-card orange">
                            <div className="stat-icon-box">
                                <MessageSquareText size={21} />
                            </div>
                            <div className="stat-content">
                                <span className="stat-label">
                                    پیام‌های جدید
                                </span>
                                <span className="stat-value">
                                    {toPersianNumber(stats.new ?? 0)}
                                    <span className="stat-currency">پیام</span>
                                </span>
                            </div>
                        </div>

                        <div className="finance-stat-card purple">
                            <div className="stat-icon-box">
                                <Eye size={21} />
                            </div>
                            <div className="stat-content">
                                <span className="stat-label">خوانده‌شده</span>
                                <span className="stat-value">
                                    {toPersianNumber(stats.read ?? 0)}
                                    <span className="stat-currency">پیام</span>
                                </span>
                            </div>
                        </div>

                        <div className="finance-stat-card green">
                            <div className="stat-icon-box">
                                <CheckCircle2 size={21} />
                            </div>
                            <div className="stat-content">
                                <span className="stat-label">
                                    پاسخ‌داده‌شده
                                </span>
                                <span className="stat-value">
                                    {toPersianNumber(stats.answered ?? 0)}
                                    <span className="stat-currency">پیام</span>
                                </span>
                            </div>
                        </div>

                        <div className="finance-stat-card red">
                            <div className="stat-icon-box">
                                <XCircle size={21} />
                            </div>
                            <div className="stat-content">
                                <span className="stat-label">بسته‌شده</span>
                                <span className="stat-value">
                                    {toPersianNumber(stats.closed ?? 0)}
                                    <span className="stat-currency">پیام</span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                {/* Archive filters */}
                <div className="status-filters contact-status-filters contact-archive-filters">
                    {[
                        {
                            value: "active",
                            label: "پیام‌های فعال",
                            icon: Inbox,
                        },
                        {
                            value: "archived",
                            label: "بایگانی‌شده",
                            icon: Archive,
                        },
                    ].map((tab) => {
                        const TabIcon = tab.icon;

                        return (
                            <button
                                key={tab.value}
                                type="button"
                                className={`filter-btn ${
                                    activeArchive === tab.value ? "active" : ""
                                }`}
                                onClick={() => setArchive(tab.value)}
                            >
                                <TabIcon size={16} />
                                <span>{tab.label}</span>
                            </button>
                        );
                    })}
                </div>
                {/* Status filters */}
                <div className="status-filters contact-status-filters">
                    {[
                        { value: "all", label: "همه", count: stats.total },
                        { value: "new", label: "جدید", count: stats.new },
                        {
                            value: "read",
                            label: "خوانده‌شده",
                            count: stats.read,
                        },
                        {
                            value: "answered",
                            label: "پاسخ‌داده‌شده",
                            count: stats.answered,
                        },
                        {
                            value: "closed",
                            label: "بسته‌شده",
                            count: stats.closed,
                        },
                    ].map((tab) => (
                        <button
                            key={tab.value}
                            type="button"
                            className={`filter-btn ${
                                activeStatus === tab.value ? "active" : ""
                            }`}
                            onClick={() => setStatus(tab.value)}
                        >
                            {tab.label}

                            {Number(tab.count) > 0 && (
                                <span className="filter-count-badge">
                                    {toPersianNumber(tab.count)}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* Search */}
                <div className="finance-card contact-search-card">
                    <div className="contact-search-form">
                        {/* <div className="contact-search-input-wrapper"> */}
                        <SearchComponent
                            value={search}
                            onChange={setSearch}
                            onSearch={handleSearch}
                            placeholder="جستجو بر اساس نام، شماره تماس، ایمیل یا موضوع..."
                            delay={500}
                            isLoading={isSearching}
                        />
                        {/* </div> */}

                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={clearFilters}
                        >
                            پاک کردن
                        </button>
                    </div>
                </div>

                {/* Messages */}
                <div className="finance-card">
                    <div className="finance-card-header">
                        <div className="card-icon-box blue">
                            <MessageSquareText size={20} />
                        </div>

                        <h2>
                            {activeArchive === "archived"
                                ? "پیام‌های بایگانی‌شده"
                                : "فهرست پیام‌های فعال"}
                        </h2>

                        <span className="permissions-count">
                            {toPersianNumber(items.length)} پیام
                        </span>
                    </div>

                    {items.length === 0 ? (
                        <div className="empty-state-large contact-empty-state">
                            <Inbox size={48} />
                            <p>پیامی با مشخصات انتخاب‌شده پیدا نشد.</p>
                        </div>
                    ) : (
                        <div className="contact-message-list">
                            {items.map((item) => {
                                const status =
                                    statusConfig[item.status] ||
                                    statusConfig.new;
                                const StatusIcon = status.icon;

                                return (
                                    <Link
                                        key={item.id}
                                        href={route(
                                            "admin.page-contact-submissions.show",
                                            item.id,
                                        )}
                                        className={`contact-message-item ${
                                            item.status === "new"
                                                ? "is-new"
                                                : ""
                                        }`}
                                    >
                                        <div className="contact-message-avatar">
                                            <User size={21} />
                                        </div>

                                        <div className="contact-message-content">
                                            <div className="contact-message-heading">
                                                <div className="contact-message-title">
                                                    <strong>{item.name}</strong>

                                                    {item.status === "new" && (
                                                        <span className="contact-unread-dot" />
                                                    )}
                                                </div>

                                                <span className="contact-message-date">
                                                    <CalendarDays size={13} />
                                                    {formatFullDateTime(
                                                        item.created_at,
                                                    )}
                                                </span>
                                            </div>

                                            <div className="contact-message-subject">
                                                {item.subject || "بدون موضوع"}
                                            </div>

                                            <p className="contact-message-preview">
                                                {item.message}
                                            </p>

                                            <div className="contact-message-meta">
                                                {item.phone && (
                                                    <span>
                                                        <Phone size={12} />
                                                        <span dir="ltr">
                                                            {item.phone}
                                                        </span>
                                                    </span>
                                                )}

                                                {item.email && (
                                                    <span>
                                                        <Mail size={12} />
                                                        {item.email}
                                                    </span>
                                                )}

                                                {item.page?.title && (
                                                    <span>
                                                        <MessageCircle
                                                            size={12}
                                                        />
                                                        {item.page.title}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="contact-message-side">
                                            <span
                                                className={`contact-status-badge ${status.className}`}
                                            >
                                                <StatusIcon size={13} />
                                                {status.label}
                                            </span>

                                            <ChevronLeft size={18} />
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>

                <Pagination links={pagination.links} only={pagination} />
            </div>
        </Layout>
    );
}
