import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Stars from "@/components/Stars";

// reviews list and write-review form for patients
export default function HospitalReviewsCard({
  reviews,
  stats,
  session,
  canReview,
  rating,
  setRating,
  comment,
  setComment,
  submitReview,
  submitting,
  reviewError,
  reviewInfo,
}) {
  return (
    <div className="space-y-6">
      {/* list of all patient reviews */}
      <Card className="rounded-2xl border-muted shadow-lg">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            Patient Reviews
            <Stars value={stats.avgRating} />
            <span className="text-amber-400 font-bold">{stats.avgRating.toFixed(1)}</span>
          </CardTitle>
          <CardDescription>
            {stats.totalReviews} review{stats.totalReviews !== 1 ? "s" : ""}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {reviews.length === 0 ? (
            <div className="text-sm text-muted-foreground">No reviews yet. Be the first!</div>
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div key={r._id} className="rounded-xl border border-muted bg-muted/10 p-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="font-semibold text-sm">{r.patientId?.name || "Patient"}</div>
                    <div className="flex items-center gap-1">
                      <Stars value={r.rating} />
                      <span className="text-xs text-muted-foreground ml-1">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  {r.comment && <p className="text-sm text-muted-foreground mt-1">{r.comment}</p>}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* rate hospital card if patient has completed appointment */}
      {session?.role === "patient" && canReview && (
        <Card className="rounded-2xl border-muted shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Rate this Hospital</CardTitle>
            <CardDescription>Share your experience</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {reviewError && (
              <div className="text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl p-2">
                {reviewError}
              </div>
            )}
            {reviewInfo && (
              <div className="text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-2">
                {reviewInfo}
              </div>
            )}
            <div className="space-y-1">
              <Label>Your Rating</Label>
              <Stars value={rating} interactive onChange={setRating} />
            </div>
            <div className="space-y-1">
              <Label>Comment (optional)</Label>
              <Input
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="How was your experience?"
                className="rounded-xl"
              />
            </div>
            <Button onClick={submitReview} disabled={submitting} className="rounded-xl w-full">
              {submitting ? "Submitting..." : "Submit Review"}
            </Button>
          </CardContent>
        </Card>
      )}

      {session?.role === "patient" && !canReview && (
        <div className="text-xs text-muted-foreground bg-muted/20 border border-muted rounded-2xl p-4 text-center italic">
          🔒 Complete an appointment at this hospital to leave a review.
        </div>
      )}
    </div>
  );
}
