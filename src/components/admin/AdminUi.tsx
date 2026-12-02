"use client";

import type { ReactNode } from "react";

export function AdminPageHeader({
  title,
  updatedAt,
  actions,
}: {
  title: string;
  updatedAt?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="admin-page-header">
      <div>
        <h1>{title}</h1>
        {updatedAt ? <p className="admin-updated">{updatedAt}</p> : null}
      </div>
      {actions ? <div className="admin-page-actions">{actions}</div> : null}
    </div>
  );
}

export function AdminStatusPill({ status }: { status: string }) {
  return <span className={`admin-status admin-status-${status}`}>{status}</span>;
}

export function AdminDialog({
  title,
  children,
  onClose,
  actions,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  actions: ReactNode;
}) {
  return (
    <div className="admin-dialog-backdrop" role="presentation" onClick={onClose}>
      <div
        className="admin-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <h2>{title}</h2>
        <div className="admin-dialog-body">{children}</div>
        <div className="admin-dialog-actions">{actions}</div>
      </div>
    </div>
  );
}

export function AdminDenied({ message }: { message?: string }) {
  return (
    <div className="admin-denied">
      <h1>ไม่มีสิทธิ์เข้าถึง</h1>
      <p>{message || "บัญชีของคุณไม่สามารถเปิดหน้านี้ได้"}</p>
      <p>
        <a href="/admin">กลับไปภาพรวม</a>
      </p>
    </div>
  );
}

export function AdminFilterBar({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={["admin-toolbar", className].filter(Boolean).join(" ")} role="search" aria-label={label}>
      {children}
    </div>
  );
}

export function AdminSearchIcon() {
  return (
    <span className="admin-ctl__icon" aria-hidden="true">
      <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
        <circle cx="6.2" cy="6.2" r="4.4" stroke="currentColor" strokeWidth="1.5" />
        <path d="M9.7 9.7 12.4 12.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function AdminControl({
  className,
  label,
  htmlFor,
  groupLabel,
  active,
  icon,
  children,
}: {
  className?: string;
  label?: string;
  htmlFor?: string;
  groupLabel?: string;
  active?: boolean;
  icon?: ReactNode;
  children: ReactNode;
}) {
  const isGroup = Boolean(groupLabel);
  return (
    <div
      className={["admin-ctl", className].filter(Boolean).join(" ")}
      data-active={active ? "true" : undefined}
      {...(isGroup ? { role: "group" as const, "aria-label": groupLabel } : {})}
    >
      {icon}
      {label ? (
        isGroup ? (
          <span className="admin-ctl__key">{label}</span>
        ) : (
          <label className="admin-ctl__key" htmlFor={htmlFor}>
            {label}
          </label>
        )
      ) : null}
      {children}
    </div>
  );
}
