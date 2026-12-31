import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Link } from "react-router-dom";
import { useRouter } from "@/hooks/useRouter";
const BLOCKED_NAME_PATTERNS = /^(asdf|qwer|zxcv|hjkl|test|user|admin|abcd|xyz|demo|name|fake|none|null|temp|random)\b/i;

function validateFullName(name) {
    const trimmed = (name || "").trim().replace(/\s+/g, " ");
    if (trimmed.length < 3 || trimmed.length > 60) {
        return "Full name must be between 3 and 60 characters.";
    }
    if (!/^[A-Za-z][A-Za-z\s.'-]*$/.test(trimmed)) {
        return "Full name can only contain letters, spaces, dots, hyphens, and apostrophes.";
    }
    if (/(.)\1{2,}/i.test(trimmed)) {
        return "Please enter a valid real name (avoid repeated characters).";
    }
    const words = trimmed.split(/\s+/).filter(Boolean);
    const letterCount = trimmed.replace(/[^A-Za-z]/g, "").length;
    const uniqueLetters = new Set(trimmed.replace(/[^A-Za-z]/g, "").toLowerCase()).size;
    if (letterCount < 3 || uniqueLetters < 3) {
        return "Please enter a valid real name.";
    }
    if (words.some((w) => BLOCKED_NAME_PATTERNS.test(w))) {
        return "Please enter your real name instead of a random or placeholder name.";
    }
    if (words.some((w) => w.replace(/[^A-Za-z]/g, "").length >= 4 && !/[aeiouy]/i.test(w))) {
        return "Please enter a valid real name.";
    }
    return null;
}

function getPasswordChecks(password) {
    const p = password || "";
    return {
        length: p.length >= 8,
        upper: /[A-Z]/.test(p),
        lower: /[a-z]/.test(p),
        number: /[0-9]/.test(p),
        special: /[^A-Za-z0-9\s]/.test(p),
    };
}

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "PATIENT",
        hospitalId: "",
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();
    const passwordChecks = getPasswordChecks(formData.password);
    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");
        const nameError = validateFullName(formData.name);
        if (nameError) {
            setError(nameError);
            return;
        }
        if (!passwordChecks.length || !passwordChecks.upper || !passwordChecks.lower || !passwordChecks.number || !passwordChecks.special) {
            setError("Password must be 8+ characters and include uppercase, lowercase, number, and special character.");
            return;
        }
        setLoading(true);
        try {
            const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    name: formData.name.trim().replace(/\s+/g, " "),
                }),
            });
            const data = await response.json();
            if (response.ok) {
                localStorage.setItem("mediqueue_session", JSON.stringify({
                    _id: data._id,
                    name: data.name,
                    email: data.email,
                    role: data.role,
                    hospitalId: data.hospitalId,
                    hospitalIds: data.hospitalIds,
                    isOnboarded: data.isOnboarded,
                    accessToken: data.accessToken,
                    refreshToken: data.refreshToken,
                }));
                // Role-based redirect
                if (data.role === "doctor" && !data.isOnboarded) {
                    router.push("/doctor/onboarding");
                    return;
                }
                const roleRedirects = {
                    patient: "/patient",
                    doctor: "/doctor",
                    hospital_admin: "/admin",
                    super_admin: "/superadmin",
                };
                router.push(roleRedirects[data.role] || "/");
            }
            else {
                setError(data.message || "Registration failed");
            }
        }
        catch {
            setError("Server connection failed");
        }
        finally {
            setLoading(false);
        }
    };
    return (<div className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden">
      {/* Background Wallpaper */}
      <div className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: 'url("/wallpaper.png")' }}/>
      <div className="absolute inset-0 z-0 bg-black/20 backdrop-blur-[2px]"/>

      <Card className="relative z-10 w-full max-w-[450px] shadow-2xl rounded-[2.5rem] border-white/10 bg-black/40 backdrop-blur-2xl p-2">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <img src="/logo.png" alt="MediQueue Logo" className="w-20 h-20 object-contain"/>
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight text-primary">Join MediQueue</CardTitle>
          <CardDescription>
            Choose your role and enter your details to get started
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleRegister}>
          <CardContent className="space-y-4">
            {error && (<div className="p-3 text-sm font-medium text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl text-center">
                {error}
              </div>)}
            
            <div className="space-y-2">
              <Label>Select Your Role</Label>
              <div className="grid grid-cols-2 gap-2">
                {["PATIENT", "DOCTOR", "HOSPITAL_ADMIN"].map((role) => (<button key={role} type="button" onClick={() => setFormData({ ...formData, role })} className={`px-3 py-2 text-xs font-bold rounded-xl border transition-all ${formData.role === role
                ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20"
                : "bg-muted/50 text-muted-foreground border-muted hover:border-primary/50"}`}>
                    {role.replace("_", " ")}
                  </button>))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" placeholder="John Doe" className="rounded-xl bg-muted/30" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required/>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="john@example.com" className="rounded-xl bg-muted/30" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required/>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="e.g. Secure@123" className="rounded-xl bg-muted/30" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required/>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 pt-1 text-[11px]">
                <span className={passwordChecks.length ? "text-emerald-400" : "text-muted-foreground"}>
                  {passwordChecks.length ? "✓" : "•"} 8+ characters
                </span>
                <span className={passwordChecks.upper ? "text-emerald-400" : "text-muted-foreground"}>
                  {passwordChecks.upper ? "✓" : "•"} Uppercase (A-Z)
                </span>
                <span className={passwordChecks.lower ? "text-emerald-400" : "text-muted-foreground"}>
                  {passwordChecks.lower ? "✓" : "•"} Lowercase (a-z)
                </span>
                <span className={passwordChecks.number ? "text-emerald-400" : "text-muted-foreground"}>
                  {passwordChecks.number ? "✓" : "•"} Number (0-9)
                </span>
                <span className={`col-span-2 ${passwordChecks.special ? "text-emerald-400" : "text-muted-foreground"}`}>
                  {passwordChecks.special ? "✓" : "•"} Special character (@, #, !, $, etc.)
                </span>
              </div>
            </div>

            {(formData.role === "DOCTOR" || formData.role === "HOSPITAL_ADMIN") && (<div className="space-y-2">
                <Label htmlFor="hospitalId">Hospital Id (optional)</Label>
                <Input id="hospitalId" placeholder="Mongo ObjectId (leave empty to auto-create)" className="rounded-xl bg-muted/30 font-mono" value={formData.hospitalId} onChange={(e) => setFormData({ ...formData, hospitalId: e.target.value })}/>
              </div>)}
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <Button type="submit" className="w-full rounded-xl py-6 text-lg font-bold shadow-lg shadow-primary/20" disabled={loading}>
              {loading ? "Creating Account..." : "Create Account"}
            </Button>
            <div className="text-sm text-muted-foreground text-center">
              Already have an account? <Link to="/login" className="text-primary font-bold hover:underline">Login</Link>
            </div>
          </CardFooter>
        </form>
      </Card>
    </div>);
}
