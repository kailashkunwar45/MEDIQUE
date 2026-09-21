import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

// card displaying address, phone, email and subscription tier
export default function HospitalInfoCard({ hospital }) {
  return (
    <Card className="rounded-2xl border-muted shadow-lg">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Contact &amp; Info</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          <span>📍</span> <span>{hospital.address}</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <span>✉️</span>
          <a href={`mailto:${hospital.contactEmail}`} className="hover:text-primary transition-colors break-all">
            {hospital.contactEmail}
          </a>
        </div>
        {hospital.contactPhone && (
          <div className="flex items-center gap-2 text-muted-foreground">
            <span>📞</span>
            <a href={`tel:${hospital.contactPhone}`} className="hover:text-primary transition-colors">
              {hospital.contactPhone}
            </a>
          </div>
        )}
        <div className="flex items-center gap-2 text-muted-foreground">
          <span>⭐</span>
          <span className="capitalize">{hospital.subscriptionTier} tier</span>
        </div>
      </CardContent>
    </Card>
  );
}
