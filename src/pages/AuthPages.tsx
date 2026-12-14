import { useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Building,
  Check,
  CheckCircle,
  ChevronRight,
  Eye,
  GraduationCap,
  Hash,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  Shield,
  User as UserIcon,
} from "lucide-react";
import { api, setToken } from "../services/api";
import { C, btnBrand, btnP, btnS, inp } from "../styles/theme";
import type { AuthPageProps } from "../types";
import { FormField } from "../components/ui";
import { LegalModal } from "../components/ui/LegalModals";

export function LoginPage({ onLogin, onNavigate }: AuthPageProps) {
  const [email, setEmail] = useState("l240690@lhr.nu.edu.pk");
  const [password, setPassword] = useState("128");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [legalModal, setLegalModal] = useState<"privacy" | "terms" | null>(null);

  const handleLogin = async (role: string) => {
    setLoading(true);
    setError("");
    try {
      if (role === "admin") {
        const data = await api.post("/api/auth/login", {
          email: "admin@university.edu",
          password: "128",
        });
        setToken(data.token);
        onLogin?.(JSON.stringify({ ...data.user, role: "admin" }));
      } else {
        const trimmedEmail = email.trim().toLowerCase();
        const emailRegex = /^([likpmf])(\d{2})(\d{4})@(lhr|isb|khi|pwr|mul|fsd)\.nu\.edu\.pk$/i;
        const match = trimmedEmail.match(emailRegex);
        if (!match) {
          throw new Error("Invalid university email. Format: L241234@lhr.nu.edu.pk (campuses: L, I, K, P, M, F)");
        }
        const currentYear = new Date().getFullYear() % 100;
        if (parseInt(match[2], 10) > currentYear) {
          throw new Error(`Invalid enrollment year (${match[2]}). Cannot exceed current year (${currentYear}).`);
        }
        const data = await api.post("/api/auth/login", { email: trimmedEmail, password });
        setToken(data.token);
        onLogin?.(JSON.stringify(data.user));
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: C.base, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <LegalModal type={legalModal} onClose={() => setLegalModal(null)} />
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: C.brand,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <BookOpen size={20} color="#FFFFFF" />
            </div>
            <h1 style={{ fontSize: 26, fontWeight: 800, margin: 0, color: C.tx, letterSpacing: "-0.02em" }}>
              UniConnect
            </h1>
          </div>
          <p style={{ color: C.txM, fontSize: 14, margin: 0 }}>Your campus collaboration platform</p>
        </div>

        <div className="authCard" style={{ padding: 32 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: C.tx, margin: "0 0 4px" }}>Welcome back</h2>
          <p style={{ color: C.txM, fontSize: 13, margin: "0 0 22px" }}>Sign in with your university email</p>

          <FormField label="University Email">
            <div style={{ position: "relative" }}>
              <Mail size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
              <input
                style={{ ...inp, paddingLeft: 36 }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="L241234@lhr.nu.edu.pk"
              />
            </div>
          </FormField>

          <FormField label="Password">
            <div style={{ position: "relative" }}>
              <Lock size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
              <input
                type={showPw ? "text" : "password"}
                style={{ ...inp, paddingLeft: 36, paddingRight: 40 }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
              <button
                onClick={() => setShowPw(!showPw)}
                style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: C.txM, cursor: "pointer" }}
              >
                <Eye size={16} />
              </button>
            </div>
          </FormField>

          <button
            onClick={() => onNavigate("resetPassword")}
            style={{ background: "none", border: "none", color: C.brand, fontSize: 13, fontWeight: 600, cursor: "pointer", padding: 0, marginBottom: 14 }}
          >
            Forgot password?
          </button>

          {error && (
            <div style={{ background: "var(--danger-bg)", border: "1px solid var(--danger-border)", borderRadius: 6, padding: "8px 12px", marginBottom: 12, color: "var(--danger-text)", fontSize: 13 }}>
              {error}
            </div>
          )}

          <button
            onClick={() => handleLogin("student")}
            style={{ ...btnP, width: "100%", justifyContent: "center", marginBottom: 10, opacity: loading ? 0.7 : 1 }}
            disabled={loading}
          >
            {loading ? <RefreshCw size={16} className="spin" /> : <><Check size={16} /> Sign In</>}
          </button>

          <button onClick={() => onNavigate("adminLogin")} style={{ ...btnS, width: "100%", justifyContent: "center", fontSize: 13 }}>
            <Shield size={14} color={C.brand} /> Admin Portal
          </button>

          <div style={{ borderTop: `1px solid ${C.border}`, marginTop: 22, paddingTop: 18, textAlign: "center" }}>
            <span style={{ color: C.txM, fontSize: 13 }}>Don't have an account? </span>
            <button onClick={() => onNavigate("register")} style={{ background: "none", border: "none", color: C.brand, fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
              Register here
            </button>
            <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 12 }}>
              <button
                onClick={() => setLegalModal("privacy")}
                style={{ background: "none", border: "none", padding: 0, color: C.txM, fontSize: 12, cursor: "pointer", textDecoration: "underline" }}
              >
                Privacy Policy
              </button>
              <button
                onClick={() => setLegalModal("terms")}
                style={{ background: "none", border: "none", padding: 0, color: C.txM, fontSize: 12, cursor: "pointer", textDecoration: "underline" }}
              >
                Terms & Conditions
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminLoginPage({ onLogin, onNavigate }: AuthPageProps) {
  const [email, setEmail] = useState("admin@university.edu");
  const [password, setPassword] = useState("128");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.post("/api/auth/login", { email, password });
      setToken(data.token);
      onLogin?.(JSON.stringify({ ...data.user, role: "admin" }));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Admin login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: C.base, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <LegalModal type={legalModal} onClose={() => setLegalModal(null)} />
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: C.brandTint, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Shield size={20} color={C.brand} />
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, color: C.tx }}>Admin Portal</h1>
          </div>
        </div>

        <div className="authCard" style={{ padding: 32, borderTop: `3px solid ${C.brand}` }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: C.tx, margin: "0 0 4px" }}>System Access</h2>
          <p style={{ color: C.txM, fontSize: 13, margin: "0 0 22px" }}>Restricted to university administration</p>

          <FormField label="Admin Email">
            <input style={inp} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@university.edu" />
          </FormField>
          <FormField label="Password">
            <input type="password" style={inp} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </FormField>

          {error && (
            <div style={{ color: "var(--danger-text)", fontSize: 13, padding: "8px 12px", background: "var(--danger-bg)", border: "1px solid var(--danger-border)", borderRadius: 6, marginBottom: 12 }}>
              {error}
            </div>
          )}

          <button
            onClick={handleLogin}
            style={{ ...btnBrand, width: "100%", justifyContent: "center", marginBottom: 14 }}
            disabled={loading}
          >
            {loading ? "Authenticating..." : "Sign In to Admin Portal"}
          </button>
          <button onClick={() => onNavigate("login")} style={{ background: "none", border: "none", color: C.txM, fontSize: 13, fontWeight: 600, cursor: "pointer", width: "100%" }}>
            Return to Student Portal
          </button>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage({ onNavigate }: AuthPageProps) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: "", email: "", dept: "Computer Science", semester: "6", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const upd = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const depts = [
    "Computer Science",
    "Mathematics",
    "Physics",
    "Electrical Engineering",
    "Mechanical Engineering",
    "Chemistry",
    "Economics",
  ];

  const handleRegister = async () => {
    setLoading(true);
    setError("");
    try {
      const { name, email, dept, semester, password } = form;
      const emailRegex = /^([likpmf])(\d{2})(\d{4})@(lhr|isb|khi|pwr|mul|fsd)\.nu\.edu\.pk$/i;
      const match = email.trim().match(emailRegex);
      if (!match) {
        throw new Error("Invalid campus email. Format: L241234@lhr.nu.edu.pk (campuses: L, I, K, P, M, F)");
      }

      const letter = match[1].toLowerCase();
      const year = match[2];
      const campus = match[4].toLowerCase();
      const campusMap: Record<string, string> = { lhr: "l", isb: "i", khi: "k", pwr: "p", mul: "m", fsd: "f" };
      if (campusMap[campus] !== letter) {
        throw new Error("Roll number campus initial does not match email domain.");
      }

      const currentYearTwoDigits = new Date().getFullYear() % 100;
      const enrollYear = parseInt(year, 10);
      if (enrollYear > currentYearTwoDigits) {
        throw new Error(`Invalid enrollment year (${year}). Cannot exceed current year (${currentYearTwoDigits}).`);
      }

      const computedSemester = (currentYearTwoDigits - enrollYear) * 2;
      const finalSemester = computedSemester > 0 ? computedSemester : parseInt(semester, 10);

      const data = await api.post("/api/auth/register", {
        name,
        displayName: name,
        email: email.trim().toLowerCase(),
        department: dept,
        semester: String(finalSemester),
        password,
      });
      localStorage.setItem("uc_pending_user_id", data.userId || data.user?.id || "");
      onNavigate("verifyStudent");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: C.base, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, overflowY: "auto" }}>
      <div style={{ width: "100%", maxWidth: 460 }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: C.brand, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <BookOpen size={18} color="#FFFFFF" />
            </div>
            <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0, color: C.tx }}>UniConnect</h1>
          </div>
        </div>

        <div className="authCard" style={{ padding: 32 }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
            {[1, 2].map((s) => (
              <div key={s} style={{ flex: 1, height: 4, borderRadius: 2, background: step >= s ? C.brand : C.border, transition: "background 0.2s" }} />
            ))}
          </div>

          {step === 1 ? (
            <>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: C.tx, margin: "0 0 4px" }}>Create account</h2>
              <p style={{ color: C.txM, fontSize: 13, margin: "0 0 22px" }}>Step 1 of 2: Personal info</p>
              <FormField label="Full Name">
                <div style={{ position: "relative" }}>
                  <UserIcon size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
                  <input style={{ ...inp, paddingLeft: 34 }} value={form.name} onChange={(e) => upd("name", e.target.value)} placeholder="Your full name" />
                </div>
              </FormField>
              <FormField label="University Email">
                <div style={{ position: "relative" }}>
                  <Mail size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
                  <input style={{ ...inp, paddingLeft: 34 }} value={form.email} onChange={(e) => upd("email", e.target.value)} placeholder="L241234@lhr.nu.edu.pk" />
                </div>
              </FormField>
              <FormField label="Password">
                <div style={{ position: "relative" }}>
                  <Lock size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
                  <input type="password" style={{ ...inp, paddingLeft: 34 }} value={form.password} onChange={(e) => upd("password", e.target.value)} placeholder="Min 8 characters" />
                </div>
              </FormField>
              <button onClick={() => setStep(2)} style={{ ...btnP, width: "100%", justifyContent: "center" }}>
                Continue <ChevronRight size={16} />
              </button>
            </>
          ) : (
            <>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: C.tx, margin: "0 0 4px" }}>Academic details</h2>
              <p style={{ color: C.txM, fontSize: 13, margin: "0 0 22px" }}>Step 2 of 2: Verify your student status</p>
              <FormField label="Department">
                <div style={{ position: "relative" }}>
                  <Building size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
                  <select style={{ ...inp, paddingLeft: 34 }} value={form.dept} onChange={(e) => upd("dept", e.target.value)}>
                    {depts.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </FormField>
              <FormField label="Current Semester">
                <div style={{ position: "relative" }}>
                  <GraduationCap size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
                  <select style={{ ...inp, paddingLeft: 34 }} value={form.semester} onChange={(e) => upd("semester", e.target.value)}>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                </div>
              </FormField>
              <FormField label="Student ID">
                <div style={{ position: "relative" }}>
                  <Hash size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
                  <input style={{ ...inp, paddingLeft: 34 }} placeholder="e.g. STU20230042" />
                </div>
              </FormField>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setStep(1)} style={{ ...btnS, flex: 1, justifyContent: "center" }}>
                  <ArrowLeft size={15} /> Back
                </button>
                <button onClick={handleRegister} style={{ ...btnP, flex: 1, justifyContent: "center", opacity: loading ? 0.7 : 1 }} disabled={loading}>
                  {loading ? <RefreshCw size={15} className="spin" /> : <>Register <CheckCircle size={15} /></>}
                </button>
              </div>
              {error && (
                <div style={{ background: "var(--danger-bg)", border: "1px solid var(--danger-border)", borderRadius: 6, padding: "8px 12px", marginTop: 12, color: "var(--danger-text)", fontSize: 13 }}>
                  {error}
                </div>
              )}
            </>
          )}

          <div style={{ textAlign: "center", marginTop: 20 }}>
            <span style={{ color: C.txM, fontSize: 13 }}>Already have an account? </span>
            <button onClick={() => onNavigate("login")} style={{ background: "none", border: "none", color: C.brand, fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
              Sign in
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function VerifyStudentPage({ onNavigate }: AuthPageProps) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleVerify = async () => {
    setLoading(true);
    setError("");
    try {
      const userId = localStorage.getItem("uc_pending_user_id");
      await api.post("/api/auth/verify", { userId, code });
      localStorage.removeItem("uc_pending_user_id");
      onNavigate("login");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: C.base, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div className="authCard" style={{ padding: 32, textAlign: "center" }}>
          <div style={{ width: 56, height: 56, borderRadius: 12, background: C.brandTint, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 18px" }}>
            <Mail size={26} color={C.brand} />
          </div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: C.tx, margin: "0 0 8px" }}>Verify your email</h2>
          <p style={{ color: C.txM, fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>
            We've sent a 6-digit code to <strong style={{ color: C.tx }}>L241234@lhr.nu.edu.pk</strong>. Enter it below to verify your student status.
          </p>
          <div style={{ marginBottom: 20 }}>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              maxLength={6}
              className="tabular-nums"
              style={{
                width: "100%",
                height: 50,
                textAlign: "center",
                letterSpacing: 8,
                fontSize: 22,
                fontWeight: 700,
                background: C.base,
                border: `1px solid ${C.border}`,
                borderRadius: 8,
                color: C.tx,
              }}
              placeholder="000000"
            />
          </div>
          {error && (
            <div style={{ background: "var(--danger-bg)", border: "1px solid var(--danger-border)", borderRadius: 6, padding: "8px 12px", marginBottom: 12, color: "var(--danger-text)", fontSize: 13 }}>
              {error}
            </div>
          )}
          <button
            onClick={handleVerify}
            style={{ ...btnP, width: "100%", justifyContent: "center", marginBottom: 12, opacity: loading ? 0.7 : 1 }}
            disabled={loading}
          >
            {loading ? <RefreshCw size={16} className="spin" /> : <><CheckCircle size={16} /> Verify & Continue</>}
          </button>
          <button style={{ background: "none", border: "none", color: C.txM, fontSize: 13, cursor: "pointer" }}>
            Didn't receive it? Resend code
          </button>
        </div>
      </div>
    </div>
  );
}

export function ResetPasswordPage({ onNavigate }: AuthPageProps) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleReset = async () => {
    setLoading(true);
    setError("");
    try {
      await api.post("/api/auth/reset-password", { email });
      setSent(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: C.base, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div className="authCard" style={{ padding: 32 }}>
          <div style={{ width: 48, height: 48, borderRadius: 10, background: C.accentTint, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
            <KeyRound size={22} color={C.accent} />
          </div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: C.tx, margin: "0 0 8px" }}>
            {sent ? "Check your email" : "Reset password"}
          </h2>
          {!sent ? (
            <>
              <p style={{ color: C.txM, fontSize: 13, marginBottom: 22 }}>
                Enter your university email and we'll send a reset link.
              </p>
              <FormField label="University Email">
                <input style={inp} placeholder="L241234@lhr.nu.edu.pk" value={email} onChange={(e) => setEmail(e.target.value)} />
              </FormField>
              {error && (
                <div style={{ background: "var(--danger-bg)", border: "1px solid var(--danger-border)", borderRadius: 6, padding: "8px 12px", marginBottom: 12, color: "var(--danger-text)", fontSize: 13 }}>
                  {error}
                </div>
              )}
              <button
                onClick={handleReset}
                style={{ ...btnP, width: "100%", justifyContent: "center", opacity: loading ? 0.7 : 1 }}
                disabled={loading}
              >
                {loading ? <RefreshCw size={15} className="spin" /> : "Send Reset Link"}
              </button>
            </>
          ) : (
            <>
              <p style={{ color: C.txM, fontSize: 13, marginBottom: 22, lineHeight: 1.6 }}>
                We've sent a password reset link to your email. Check your inbox and follow the instructions.
              </p>
              <button onClick={() => onNavigate("login")} style={{ ...btnP, width: "100%", justifyContent: "center" }}>
                Back to Sign In
              </button>
            </>
          )}
          <div style={{ textAlign: "center", marginTop: 16 }}>
            <button onClick={() => onNavigate("login")} style={{ background: "none", border: "none", color: C.txM, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              ← Back to login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
