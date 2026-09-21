import { useEffect, useState, Suspense } from "react";
import { useRouter } from "@/hooks/useRouter";
import { useSearchParams } from "@/hooks/useSearchParams";
import { Button } from "@/components/ui/button";
import BookingModal from "@/components/BookingModal";
import HospitalHero from "@/components/hospital/HospitalHero";
import HospitalDoctorsCard from "@/components/hospital/HospitalDoctorsCard";
import HospitalReviewsCard from "@/components/hospital/HospitalReviewsCard";
import HospitalInfoCard from "@/components/hospital/HospitalInfoCard";

// helper to get current session from localStorage
function getSession() {
  const raw = typeof window !== "undefined" ? localStorage.getItem("mediqueue_session") : null;
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// inner content component for hospital details
function HospitalDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const router = useRouter();

  // local state
  const [session, setSession] = useState(null);
  const [data, setData] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [canReview, setCanReview] = useState(false);
  const [showBooking, setShowBooking] = useState(false);

  // review form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewInfo, setReviewInfo] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setSession(getSession());
  }, []);

  // load hospital details, reviews, and check if user can leave a review
  const loadData = () => {
    const s = getSession();
    if (!id) return;
    setLoading(true);

    const hospitalFetch = fetch(`/api/hospitals/${id}`, {
      headers: s?.accessToken ? { Authorization: `Bearer ${s.accessToken}` } : {},
    }).then((r) => r.json());

    const reviewsFetch = fetch(`/api/hospitals/${id}/reviews`, {
      headers: s?.accessToken ? { Authorization: `Bearer ${s.accessToken}` } : {},
    }).then((r) => r.json());

    const apptFetch =
      s?.accessToken && s.role === "patient"
        ? fetch(`/api/appointments/my`, {
            headers: { Authorization: `Bearer ${s.accessToken}` },
          })
            .then((r) => r.json())
            .catch(() => [])
        : Promise.resolve([]);

    Promise.all([hospitalFetch, reviewsFetch, apptFetch])
      .then(([hospitalRes, reviewsRes, appts]) => {
        if (hospitalRes?.hospital) {
          setData(hospitalRes);
        } else {
          setError(hospitalRes?.message || "Hospital not found");
        }

        if (Array.isArray(reviewsRes?.reviews)) {
          setReviews(reviewsRes.reviews);
        }

        if (Array.isArray(appts)) {
          const hasCompleted = appts.some(
            (a) => String(a.hospitalId?._id || a.hospitalId) === String(id) && a.status === "completed"
          );
          setCanReview(hasCompleted);
        }
      })
      .catch(() => setError("Failed to load hospital data"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [id]);

  // handle submitting new review
  const submitReview = async () => {
    setReviewError("");
    setReviewInfo("");
    setSubmitting(true);
    try {
      const res = await fetch(`/api/hospitals/${id}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.accessToken}`,
        },
        body: JSON.stringify({ rating, comment }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || "Failed to submit review");

      setReviewInfo("Review submitted! Thank you.");
      setComment("");
      loadData();
    } catch (e) {
      setReviewError(e?.message || "Error submitting review");
    } finally {
      setSubmitting(false);
    }
  };

  // loading spinner
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  // error screen
  if (error || !data) {
    return (
      <div className="min-h-screen bg-background p-8 flex flex-col items-center justify-center gap-4">
        <div className="text-rose-400 text-lg font-semibold">{error || "Hospital not found"}</div>
        <Button onClick={() => router.back()} variant="outline" className="rounded-xl">
          Go Back
        </Button>
      </div>
    );
  }

  const { hospital, doctors, stats } = data;

  return (
    <div className="min-h-screen bg-background">
      {/* top hero banner */}
      <HospitalHero
        hospital={hospital}
        stats={stats}
        doctorsCount={doctors.length}
        onBookClick={() => setShowBooking(true)}
      />

      {/* main grid content */}
      <div className="max-w-5xl mx-auto px-8 py-8 grid gap-8 lg:grid-cols-3">
        {/* left column: doctors list & reviews */}
        <div className="lg:col-span-2 space-y-6">
          <HospitalDoctorsCard doctors={doctors} />
          <HospitalReviewsCard
            reviews={reviews}
            stats={stats}
            session={session}
            canReview={canReview}
            rating={rating}
            setRating={setRating}
            comment={comment}
            setComment={setComment}
            submitReview={submitReview}
            submitting={submitting}
            reviewError={reviewError}
            reviewInfo={reviewInfo}
          />
        </div>

        {/* right column: hospital contact info */}
        <div className="space-y-6">
          <HospitalInfoCard hospital={hospital} />
        </div>
      </div>

      {/* booking modal */}
      {showBooking && (
        <BookingModal
          preHospitalId={hospital._id}
          preHospitalName={hospital.name}
          onClose={() => setShowBooking(false)}
        />
      )}
    </div>
  );
}

// default exported page with suspense fallback
export default function HospitalDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      }
    >
      <HospitalDetailContent />
    </Suspense>
  );
}
