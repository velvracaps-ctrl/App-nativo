import { MatchCardSkeleton } from "./MatchCardSkeleton";

interface MatchListSkeletonProps {
  count?: number;
}

export const MatchListSkeleton = ({ count = 6 }: MatchListSkeletonProps) => {
  return (
    <div className="space-y-6">
      {Array.from({ length: count }).map((_, i) => (
        <MatchCardSkeleton key={i} />
      ))}
    </div>
  );
};
