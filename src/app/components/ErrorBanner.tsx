"use client";

export interface ErrorBannerProps {
    message: string | null;
}

export default function ErrorBanner({ message }: ErrorBannerProps) {
    if (!message) {
        return null;
    }

    return (
        <div
            role="alert"
            className="my-4 rounded bg-red-950/90 border border-red-500 px-4 py-3 text-sm text-red-100"
        >
            {message}
        </div>
    );
}