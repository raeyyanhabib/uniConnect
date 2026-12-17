import type React from "react";
import { useState } from "react";
import {
  ArrowLeft,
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

  const handleLogin = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    setError("");
    try {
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
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ minHeight: "100svh", background: C.base, display: "flex", alignItems: "center", justifyContent: "center", padding: "32px 24px" }}>
      <LegalModal type={legalModal} onClose={() => setLegalModal(null)} />
      <div className="uc-auth-split">
        <div>
          <p style={{ fontSize: 15, fontWeight: 800, color: C.brand, margin: "0 0 14px", letterSpacing: "-0.01em" }}>
            UniConnect
          </p>
          <h1 style={{ fontSize: 36, fontWeight: 800, lineHeight: 1.12, margin: "0 0 14px", color: C.tx, letterSpacing: "-0.03em" }}>
            Campus collaboration, kept simple.
          </h1>
          <p style={{ color: C.txM, fontSize: 15, margin: "0 0 24px", lineHeight: 1.6, maxWidth: 440 }}>
            Find course study partners, coordinate textbook lending, and follow verified society announcements in one shared workspace.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 12, borderLeft: `2px solid ${C.border}`, paddingLeft: 16 }}>
            <p style={{ margin: 0, fontSize: 14, color: C.tx, fontWeight: 600 }}>
              Verified university email access for campus students
            </p>
            <p style={{ margin: 0, fontSize: 14, color: C.txM }}>
              Personal emails stay private behind <span className="code-id">@username</span> handles
            </p>
            <p style={{ margin: 0, fontSize: 14, color: C.txM }}>
              Society events reviewed by campus admin before publishing
            </p>
          </div>
        </div>

        <div className="authCard" style={{ padding: 32 }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: C.tx, margin: "0 0 4px" }}>Sign in</h2>
          <p style={{ color: C.txM, fontSize: 13, margin: "0 0 22px" }}>Use your university email and password</p>

          <form onSubmit={handleLogin}>
            <FormField label="University Email" htmlFor="login-email">
              <div style={{ position: "relative" }}>
                <Mail size={16} aria-hidden="true" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  style={{ ...inp, paddingLeft: 36 }}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="L241234@lhr.nu.edu.pk"
                />
              </div>
            </FormField>

            <FormField label="Password" htmlFor="login-password">
              <div style={{ position: "relative" }}>
                <Lock size={16} aria-hidden="true" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
                <input
                  id="login-password"
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  style={{ ...inp, paddingLeft: 36, paddingRight: 42 }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  aria-label={showPw ? "Hide password" : "Show password"}
                  style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: C.txM, cursor: "pointer", padding: 6 }}
                >
                  <Eye size={16} aria-hidden="true" />
                </button>
              </div>
            </FormField>

            <button
              type="button"
              onClick={() => onNavigate("resetPassword")}
              style={{ background: "none", border: "none", color: C.brand, fontSize: 13, fontWeight: 600, cursor: "pointer", padding: 0, marginBottom: 14 }}
            >
              Forgot password?
            </button>

            {error && (
              <div role="alert" style={{ background: C.dangerBg, border: `1px solid ${C.dangerBorder}`, borderRadius: "var(--radius-sm)", padding: "8px 12px", marginBottom: 12, color: C.dangerText, fontSize: 13 }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              style={{ ...btnP, width: "100%", justifyContent: "center", marginBottom: 10, opacity: loading ? 0.7 : 1 }}
              disabled={loading}
            >
              {loading ? <RefreshCw size={16} className="spin" aria-hidden="true" /> : <><Check size={16} aria-hidden="true" /> Sign In</>}
            </button>
          </form>

          <button type="button" onClick={() => onNavigate("adminLogin")} style={{ ...btnS, width: "100%", justifyContent: "center", fontSize: 13 }}>
            <Shield size={14} color={C.brand} aria-hidden="true" /> Admin Portal
          </button>

          <div style={{ borderTop: `1px solid ${C.border}`, marginTop: 22, paddingTop: 18, textAlign: "center" }}>
            <span style={{ color: C.txM, fontSize: 13 }}>Need an account? </span>
            <button type="button" onClick={() => onNavigate("register")} style={{ background: "none", border: "none", color: C.brand, fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
              Register here
            </button>
            <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 12 }}>
              <button
                type="button"
                onClick={() => setLegalModal("privacy")}
                style={{ background: "none", border: "none", padding: 0, color: C.txM, fontSize: 12, cursor: "pointer", textDecoration: "underline" }}
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setLegalModal("terms")}
                style={{ background: "none", border: "none", padding: 0, color: C.txM, fontSize: 12, cursor: "pointer", textDecoration: "underline" }}
              >
                Terms & Conditions
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export function AdminLoginPage({ onLogin, onNavigate }: AuthPageProps) {
  const [email, setEmail] = useState("admin@university.edu");
  const [password, setPassword] = useState("128");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e?: React.FormEvent) => {
    e?.preventDefault();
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
    <main style={{ minHeight: "100svh", background: C.base, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <h1 style={{ fontSize: 26, fontWeight: 800, margin: 0, color: C.tx }}>Admin Portal</h1>
        </div>

        <div className="authCard" style={{ padding: 32, borderTop: `3px solid ${C.brand}` }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: C.tx, margin: "0 0 4px" }}>System Access</h2>
          <p style={{ color: C.txM, fontSize: 13, margin: "0 0 22px" }}>Restricted to university administration</p>

          <form onSubmit={handleLogin}>
            <FormField label="Admin Email" htmlFor="admin-email">
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                style={inp}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@university.edu"
              />
            </FormField>
            <FormField label="Password" htmlFor="admin-password">
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                style={inp}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
              />
            </FormField>

            {error && (
              <div role="alert" style={{ color: C.dangerText, fontSize: 13, padding: "8px 12px", background: C.dangerBg, border: `1px solid ${C.dangerBorder}`, borderRadius: "var(--radius-sm)", marginBottom: 12 }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              style={{ ...btnBrand, width: "100%", justifyContent: "center", marginBottom: 14 }}
              disabled={loading}
            >
              {loading ? "Authenticating..." : "Sign In to Admin Portal"}
            </button>
          </form>
          <button type="button" onClick={() => onNavigate("login")} style={{ background: "none", border: "none", color: C.txM, fontSize: 13, fontWeight: 600, cursor: "pointer", width: "100%" }}>
            Return to Student Portal
          </button>
        </div>
      </div>
    </main>
  );
}

export function RegisterPage({ onNavigate }: AuthPageProps) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: "", email: "", dept: "Computer Science", semester: "6", password: "", studentId: "" });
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

  const handleRegister = async (e?: React.FormEvent) => {
    e?.preventDefault();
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
    <main style={{ minHeight: "100svh", background: C.base, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 460 }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, color: C.tx }}>UniConnect</h1>
        </div>

        <div className="authCard" style={{ padding: 32 }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
            {[1, 2].map((s) => (
              <div key={s} style={{ flex: 1, height: 4, borderRadius: 2, background: step >= s ? C.brand : C.border, transition: "background-color 200ms" }} />
            ))}
          </div>

          {step === 1 ? (
            <>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: C.tx, margin: "0 0 4px" }}>Create account</h2>
              <p style={{ color: C.txM, fontSize: 13, margin: "0 0 22px" }}>Step 1 of 2: Personal info</p>
              <FormField label="Full Name" htmlFor="reg-name">
                <div style={{ position: "relative" }}>
                  <UserIcon size={15} aria-hidden="true" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
                  <input id="reg-name" autoComplete="name" style={{ ...inp, paddingLeft: 34 }} value={form.name} onChange={(e) => upd("name", e.target.value)} placeholder="Your full name" />
                </div>
              </FormField>
              <FormField label="University Email" htmlFor="reg-email">
                <div style={{ position: "relative" }}>
                  <Mail size={15} aria-hidden="true" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
                  <input id="reg-email" type="email" autoComplete="email" style={{ ...inp, paddingLeft: 34 }} value={form.email} onChange={(e) => upd("email", e.target.value)} placeholder="L241234@lhr.nu.edu.pk" />
                </div>
              </FormField>
              <FormField label="Password" htmlFor="reg-password">
                <div style={{ position: "relative" }}>
                  <Lock size={15} aria-hidden="true" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
                  <input id="reg-password" type="password" autoComplete="new-password" style={{ ...inp, paddingLeft: 34 }} value={form.password} onChange={(e) => upd("password", e.target.value)} placeholder="Min 3 characters" />
                </div>
              </FormField>
              <button type="button" onClick={() => setStep(2)} style={{ ...btnP, width: "100%", justifyContent: "center" }}>
                Continue <ChevronRight size={16} aria-hidden="true" />
              </button>
            </>
          ) : (
            <form onSubmit={handleRegister}>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: C.tx, margin: "0 0 4px" }}>Academic details</h2>
              <p style={{ color: C.txM, fontSize: 13, margin: "0 0 22px" }}>Step 2 of 2: Verify your student status</p>
              <FormField label="Department" htmlFor="reg-dept">
                <div style={{ position: "relative" }}>
                  <Building size={15} aria-hidden="true" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
                  <select id="reg-dept" style={{ ...inp, paddingLeft: 34 }} value={form.dept} onChange={(e) => upd("dept", e.target.value)}>
                    {depts.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </FormField>
              <FormField label="Current Semester" htmlFor="reg-semester">
                <div style={{ position: "relative" }}>
                  <GraduationCap size={15} aria-hidden="true" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
                  <select id="reg-semester" style={{ ...inp, paddingLeft: 34 }} value={form.semester} onChange={(e) => upd("semester", e.target.value)}>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                </div>
              </FormField>
              <FormField label="Student ID" htmlFor="reg-student-id">
                <div style={{ position: "relative" }}>
                  <Hash size={15} aria-hidden="true" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
                  <input id="reg-student-id" className="code-id" style={{ ...inp, paddingLeft: 34 }} value={form.studentId} onChange={(e) => upd("studentId", e.target.value)} placeholder="e.g. L240690" />
                </div>
              </FormField>
              <div style={{ display: "flex", gap: 10 }}>
                <button type="button" onClick={() => setStep(1)} style={{ ...btnS, flex: 1, justifyContent: "center" }}>
                  <ArrowLeft size={15} aria-hidden="true" /> Back
                </button>
                <button type="submit" style={{ ...btnP, flex: 1, justifyContent: "center", opacity: loading ? 0.7 : 1 }} disabled={loading}>
                  {loading ? <RefreshCw size={15} className="spin" aria-hidden="true" /> : <>Register <CheckCircle size={15} aria-hidden="true" /></>}
                </button>
              </div>
              {error && (
                <div role="alert" style={{ background: C.dangerBg, border: `1px solid ${C.dangerBorder}`, borderRadius: "var(--radius-sm)", padding: "8px 12px", marginTop: 12, color: C.dangerText, fontSize: 13 }}>
                  {error}
                </div>
              )}
            </form>
          )}

          <div style={{ textAlign: "center", marginTop: 20 }}>
            <span style={{ color: C.txM, fontSize: 13 }}>Already have an account? </span>
            <button type="button" onClick={() => onNavigate("login")} style={{ background: "none", border: "none", color: C.brand, fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
              Sign in
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export function VerifyStudentPage({ onNavigate }: AuthPageProps) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleVerify = async (e?: React.FormEvent) => {
    e?.preventDefault();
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
    <main style={{ minHeight: "100svh", background: C.base, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div className="authCard" style={{ padding: 32, textAlign: "center" }}>
          <div style={{ width: 56, height: 56, borderRadius: "var(--radius-lg)", background: C.brandTint, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 18px" }}>
            <Mail size={26} color={C.brand} aria-hidden="true" />
          </div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: C.tx, margin: "0 0 8px" }}>Verify your email</h1>
          <p style={{ color: C.txM, fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>
            Enter the 6-digit verification code sent to your university inbox (<span className="code-id">L241234@lhr.nu.edu.pk</span>).
          </p>
          <form onSubmit={handleVerify}>
            <div style={{ marginBottom: 20 }}>
              <label htmlFor="verify-code" className="visually-hidden">Verification code</label>
              <input
                id="verify-code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                maxLength={6}
                className="code-id tabular-nums"
                style={{
                  width: "100%",
                  height: 50,
                  textAlign: "center",
                  letterSpacing: 8,
                  fontSize: 22,
                  fontWeight: 700,
                  background: C.base,
                  border: `1px solid ${C.border}`,
                  borderRadius: "var(--radius-md)",
                  color: C.tx,
                }}
                placeholder="000000"
              />
            </div>
            {error && (
              <div role="alert" style={{ background: C.dangerBg, border: `1px solid ${C.dangerBorder}`, borderRadius: "var(--radius-sm)", padding: "8px 12px", marginBottom: 12, color: C.dangerText, fontSize: 13 }}>
                {error}
              </div>
            )}
            <button
              type="submit"
              style={{ ...btnP, width: "100%", justifyContent: "center", marginBottom: 12, opacity: loading ? 0.7 : 1 }}
              disabled={loading}
            >
              {loading ? <RefreshCw size={16} className="spin" aria-hidden="true" /> : <><CheckCircle size={16} aria-hidden="true" /> Verify and Continue</>}
            </button>
          </form>
          <button type="button" style={{ background: "none", border: "none", color: C.txM, fontSize: 13, cursor: "pointer" }}>
            Resend verification code
          </button>
        </div>
      </div>
    </main>
  );
}

export function ResetPasswordPage({ onNavigate }: AuthPageProps) {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleReset = async (e?: React.FormEvent) => {
    e?.preventDefault();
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
    <main style={{ minHeight: "100svh", background: C.base, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div className="authCard" style={{ padding: 32 }}>
          <div style={{ width: 48, height: 48, borderRadius: "var(--radius-md)", background: C.accentTint, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
            <KeyRound size={22} color={C.accent} aria-hidden="true" />
          </div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: C.tx, margin: "0 0 8px" }}>
            {sent ? "Check your email" : "Reset password"}
          </h1>
          {!sent ? (
            <form onSubmit={handleReset}>
              <p style={{ color: C.txM, fontSize: 13, marginBottom: 22 }}>
                Enter your university email to receive a password reset link.
              </p>
              <FormField label="University Email" htmlFor="reset-email">
                <input id="reset-email" type="email" autoComplete="email" required style={inp} placeholder="L241234@lhr.nu.edu.pk" value={email} onChange={(e) => setEmail(e.target.value)} />
              </FormField>
              {error && (
                <div role="alert" style={{ background: C.dangerBg, border: `1px solid ${C.dangerBorder}`, borderRadius: "var(--radius-sm)", padding: "8px 12px", marginBottom: 12, color: C.dangerText, fontSize: 13 }}>
                  {error}
                </div>
              )}
              <button
                type="submit"
                style={{ ...btnP, width: "100%", justifyContent: "center", opacity: loading ? 0.7 : 1 }}
                disabled={loading}
              >
                {loading ? <RefreshCw size={15} className="spin" aria-hidden="true" /> : "Send Reset Link"}
              </button>
            </form>
          ) : (
            <>
              <p style={{ color: C.txM, fontSize: 13, marginBottom: 22, lineHeight: 1.6 }}>
                A password reset link has been sent to your email. Check your inbox and follow the instructions.
              </p>
              <button type="button" onClick={() => onNavigate("login")} style={{ ...btnP, width: "100%", justifyContent: "center" }}>
                Back to Sign In
              </button>
            </>
          )}
          <div style={{ textAlign: "center", marginTop: 16 }}>
            <button
              type="button"
              onClick={() => onNavigate("login")}
              style={{ background: "none", border: "none", color: C.txM, fontSize: 13, fontWeight: 600, cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <ArrowLeft size={14} aria-hidden="true" /> Back to login
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
