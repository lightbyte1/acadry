import { Star } from "lucide-react";
import type { ReviewRow } from "../types";

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`size-3.5 ${i < rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/25"}`}
        />
      ))}
    </div>
  );
}

function ReviewCard({ review }: { review: ReviewRow }) {
  return (
    <div className="flex flex-col gap-2 py-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="bg-muted flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold">
            {review.user_id[0]}
          </div>
          <div>
            <p className="text-sm font-medium">{review.user_id}</p>
            <p className="text-muted-foreground text-xs">{review.created_at}</p>
          </div>
        </div>
        <StarRow rating={review.rating} />
      </div>
      <p className="text-muted-foreground text-sm leading-relaxed">
        {review.body}
      </p>
    </div>
  );
}

interface CourseReviewsProps {
  reviews: ReviewRow[];
  rating: number;
  reviewCount: number;
}

export default function CourseReviews({
  reviews,
  rating,
  reviewCount,
}: CourseReviewsProps) {
  // Rating distribution (mock)
  const dist = [
    { stars: 5, pct: 68 },
    { stars: 4, pct: 20 },
    { stars: 3, pct: 8 },
    { stars: 2, pct: 3 },
    { stars: 1, pct: 1 },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Summary */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-10">
        <div className="flex flex-col items-center gap-1">
          <p className="text-5xl font-bold tabular-nums">{rating.toFixed(1)}</p>
          <StarRow rating={Math.round(rating)} />
          <p className="text-muted-foreground text-xs">
            {reviewCount.toLocaleString()} reviews
          </p>
        </div>
        <div className="flex flex-1 flex-col gap-1.5">
          {dist.map(({ stars, pct }) => (
            <div key={stars} className="flex items-center gap-2">
              <span className="text-muted-foreground w-4 text-right text-xs tabular-nums">
                {stars}
              </span>
              <Star className="size-3 shrink-0 fill-amber-400 text-amber-400" />
              <div className="bg-muted h-1.5 flex-1 overflow-hidden rounded-full">
                <div
                  className="h-full rounded-full bg-amber-400"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-muted-foreground w-7 text-xs tabular-nums">
                {pct}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Review list */}
      <div className="divide-y">
        {reviews.map((r) => (
          <ReviewCard key={r.id} review={r} />
        ))}
      </div>
    </div>
  );
}
