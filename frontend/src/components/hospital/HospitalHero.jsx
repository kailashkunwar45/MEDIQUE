import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

// hero banner showing hospital name, address, contact and key counts
export default function HospitalHero({ hospital, stats, doctorsCount, onBookClick }) {
  return (
    <div className="w-full bg-gradient-to-br from-emerald-500/15 via-primary/5 to-background border-b border-muted px-8 pt-10 pb-8">
      <div className="max-w-5xl mx-auto">
        <Link to="/hospitals" className="text-sm text-primary hover:underline mb-4 inline-block">
          ← All Hospitals
        </Link>
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/30 to-primary/20 flex items-center justify-center text-3xl shrink-0 shadow-lg">
            🏥
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight">{hospital.name}</h1>
            <p className="text-muted-foreground mt-1 text-sm">{hospital.address}</p>
            <div className="flex flex-wrap gap-4 mt-3 text-sm text-muted-foreground">
              <a href={`mailto:${hospital.contactEmail}`} className="hover:text-primary transition-colors">
                ✉️ {hospital.contactEmail}
              </a>
              {hospital.contactPhone && (
                <a href={`tel:${hospital.contactPhone}`} className="hover:text-primary transition-colors">
                  📞 {hospital.contactPhone}
                </a>
              )}
            </div>
            <div className="flex gap-6 mt-3">
              <div>
                <span className="text-xl font-bold text-amber-400">{stats.avgRating.toFixed(1)}</span>
                <span className="text-xs text-muted-foreground ml-1">avg rating</span>
              </div>
              <div>
                <span className="text-xl font-bold">{stats.totalReviews}</span>
                <span className="text-xs text-muted-foreground ml-1">reviews</span>
              </div>
              <div>
                <span className="text-xl font-bold text-primary">{doctorsCount}</span>
                <span className="text-xs text-muted-foreground ml-1">doctors</span>
              </div>
            </div>
          </div>
          <Button className="rounded-xl shadow-lg shadow-primary/20" onClick={onBookClick}>
            Book Appointment
          </Button>
        </div>
      </div>
    </div>
  );
}
