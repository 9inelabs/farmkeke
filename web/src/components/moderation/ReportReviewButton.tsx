"use client";

// "Report" on a public review (farm and product pages). Signed-out visitors
// are sent to sign in first. Staff handle reports on Admin, Reports.
import { useConvexAuth, useMutation } from "convex/react";
import { Flag } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { api, type Id } from "@/convex/api";
import { routes } from "@/lib/routes";
import { ReportDialog } from "./ReportDialog";

export function ReportReviewButton({ reviewId }: { reviewId: string }) {
  const { isAuthenticated } = useConvexAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const reportReview = useMutation(api.moderation.reportReview);
  return (
    <>
      <button
        type="button"
        onClick={() => (isAuthenticated ? setOpen(true) : router.push(routes.signIn(pathname)))}
        className="inline-flex min-h-8 cursor-pointer items-center gap-1 self-start border-0 bg-transparent p-0 text-xs text-subtle underline-offset-2 hover:underline"
      >
        <Flag aria-hidden className="size-3.5" strokeWidth={1.75} />
        Report<span className="sr-only"> this review</span>
      </button>
      <ReportDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Report this review"
        onSubmit={(reason, details) => reportReview({ reviewId: reviewId as Id<"reviews">, reason, details })}
      />
    </>
  );
}
