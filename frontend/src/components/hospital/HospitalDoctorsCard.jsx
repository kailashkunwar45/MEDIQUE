import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDoctorName } from "@/lib/utils";

// card showing the list of doctors affiliated with this hospital
export default function HospitalDoctorsCard({ doctors }) {
  return (
    <Card className="rounded-2xl border-muted shadow-lg">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Our Doctors</CardTitle>
        <CardDescription>{doctors.length} doctor{doctors.length !== 1 ? "s" : ""} available</CardDescription>
      </CardHeader>
      <CardContent>
        {doctors.length === 0 ? (
          <div className="text-sm text-muted-foreground">No doctors listed yet.</div>
        ) : (
          <div className="space-y-3">
            {doctors.map((d) => {
              const initials = d.name
                .split(" ")
                .map((w) => w[0])
                .slice(0, 2)
                .join("")
                .toUpperCase();

              return (
                <div
                  key={d._id}
                  className="flex items-center gap-3 rounded-xl border border-muted bg-muted/10 p-3 hover:border-primary/30 transition-colors group"
                >
                  <Link
                    to={`/doctors?id=${d._id}`}
                    className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center font-bold text-primary text-sm shrink-0"
                  >
                    {initials}
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm group-hover:text-primary transition-colors">
                      <Link to={`/doctors?id=${d._id}`}>{formatDoctorName(d.name)}</Link>
                    </div>
                    {d.specialization && (
                      <div className="text-xs text-muted-foreground">
                        {d.specialization} {d.appointmentFee ? `· Fee: Rs. ${d.appointmentFee}` : ""}
                      </div>
                    )}
                    <div className="text-xs text-muted-foreground">{d.email}</div>
                  </div>
                  <Link to={`/doctors?id=${d._id}`}>
                    <Button size="sm" variant="outline" className="rounded-xl text-xs">
                      Profile
                    </Button>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
