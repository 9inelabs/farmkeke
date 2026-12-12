// F-80 Reviews. The layout is ReviewsView; this route gives it live data.
// A farm can report a review to Farmkeke (features/moderation).
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import { useState } from "react";
import { ReviewsView, type ReviewFilter } from "@/features/farm/ReviewsView";
import { ReportSheet } from "@/features/moderation/ReportSheet";

export default function FarmReviews() {
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const [reporting, setReporting] = useState<string | null>(null);
  const summary = useQuery(api.reviews.mySummary);
  const { results, status, loadMore } = usePaginatedQuery(api.reviews.listMine, filter === "all" ? {} : { stars: Number(filter) }, { initialNumItems: 20 });
  const reportReview = useMutation(api.moderation.reportReview);
  return (
    <>
      <ReviewsView
        summary={summary}
        reviews={status === "LoadingFirstPage" ? undefined : results}
        filter={filter}
        onFilter={setFilter}
        onLoadMore={() => status === "CanLoadMore" && loadMore(20)}
        onReport={setReporting}
      />
      <ReportSheet
        visible={reporting !== null}
        onClose={() => setReporting(null)}
        title="Report this review"
        onSubmit={async (reason, details) => {
          if (reporting !== null) await reportReview({ reviewId: reporting as Id<"reviews">, reason, details });
        }}
      />
    </>
  );
}
