import { Star } from "lucide-react";

import type { ReviewRating } from "@/types/review";

const STARS = [1, 2, 3, 4, 5];

export default function StarRating({
  rating,
  size = 17,
}: {
  rating: ReviewRating;
  size?: number;
}) {
  return (
    <span role="img" aria-label={`5점 만점에 ${rating}점`} className="inline-flex gap-0.5">
      {STARS.map((star) => (
        <Star
          key={star}
          size={size}
          fill={star <= rating ? "#ffb626" : "#e6e0da"}
          stroke="none"
          aria-hidden="true"
        />
      ))}
    </span>
  );
}
