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
import { C, btnP, btnS, inp } from "../styles/theme";
import type { AuthPageProps } from "../types";
import { FormField } from "../components/ui";

export function LoginPage({ onLogin, onNavigate }: AuthPageProps) {
  const [email, setEmail] = useState("alex.chen@university.edu");
  const [password, setPassword] = useState("password123");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (role: string) => {
    setLoading(true);
    setError("");
    try {
      if (role === "admin") {
        const data = await api.post("/api/auth/login", {
          email: "admin@university.edu",
          password: "admin123",
        });
        setToken(data.token);
        onLogin?.(JSON.stringify({ ...data.user, role: "admin" }));
      } else {
        const data = await api.post("/api/auth/login", { email, password });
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
    <div style={{ height: "100vh", background: C.base, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 30% 40%, rgba(14,165,233,0.06) 0%, transparent 60%), radial-gradient(ellipse at 70% 70%, rgba(139,92,246,0.05) 0%, transparent 50%)",
        }}
      />
      <div style={{ width: "100%", maxWidth: 420, position: "relative" }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: `linear-gradient(135deg,${C.cyan},${C.purple})`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <BookOpen size={24} color="#fff" />
            </div>
            <h1
              style={{
                fontSize: 28,
                fontWeight: 900,
                margin: 0,
                background: `linear-gradient(135deg,${C.cyanLt},${C.purple})`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              UniConnect
            </h1>
          </div>
          <p style={{ color: C.txM, fontSize: 14, margin: 0 }}>Your campus collaboration platform</p>
        </div>

        <div className="authCard" style={{ padding: 32 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: C.tx, marginTop: 0, marginBottom: 4 }}>Welcome back</h2>
          <p style={{ color: C.txM, fontSize: 13, marginBottom: 24 }}>Sign in with your university email</p>

          <FormField label="University Email">
            <div style={{ position: "relative" }}>
              <Mail size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
              <input
                style={{ ...inp, paddingLeft: 36 }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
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
            style={{ background: "none", border: "none", color: C.cyan, fontSize: 13, cursor: "pointer", padding: 0, marginBottom: 10 }}
          >
            Forgot password?
          </button>

          {error && (
            <div style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "8px 12px", marginBottom: 12, color: C.red, fontSize: 13 }}>
              {error}
            </div>
          )}

          <button
            onClick={() => handleLogin("student")}
            style={{ ...btnP, width: "100%", justifyContent: "center", marginBottom: 12, opacity: loading ? 0.7 : 1 }}
            disabled={loading}
          >
            {loading ? <RefreshCw size={16} className="spin" /> : <><Check size={16} /> Sign In</>}
          </button>

          <button onClick={() => onNavigate("adminLogin")} style={{ ...btnS, width: "100%", justifyContent: "center", fontSize: 13 }}>
            <Shield size={14} /> Admin Portal
          </button>

          <div style={{ borderTop: `1px solid ${C.border}`, marginTop: 24, paddingTop: 20, textAlign: "center" }}>
            <span style={{ color: C.txM, fontSize: 13 }}>Don't have an account? </span>
            <button onClick={() => onNavigate("register")} style={{ background: "none", border: "none", color: C.cyan, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              Register here
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminLoginPage({ onLogin, onNavigate }: AuthPageProps) {
  const [email, setEmail] = useState("admin@university.edu");
  const [password, setPassword] = useState("admin123");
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
    <div style={{ height: "100vh", background: C.base, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 30% 40%, rgba(139,92,246,0.06) 0%, transparent 60%)" }} />
      <div style={{ width: "100%", maxWidth: 420, position: "relative" }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <Shield size={32} color={C.purple} />
            <h1
              style={{
                fontSize: 28,
                fontWeight: 900,
                margin: 0,
                background: `linear-gradient(135deg,${C.cyanLt},${C.purple})`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Admin Portal
            </h1>
          </div>
        </div>

        <div className="authCard" style={{ padding: 32, borderTop: `4px solid ${C.purple}` }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: C.tx, marginTop: 0, marginBottom: 4 }}>System Access</h2>
          <p style={{ color: C.txM, fontSize: 13, marginBottom: 24 }}>Restricted to university administration</p>

          <FormField label="Admin Email">
            <input style={inp} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@university.edu" />
          </FormField>
          <FormField label="Password">
            <input type="password" style={inp} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </FormField>

          {error && (
            <div style={{ color: C.red, fontSize: 13, padding: "8px 12px", background: "rgba(239,68,68,0.1)", borderRadius: 8, marginBottom: 12 }}>
              {error}
            </div>
          )}

          <button
            onClick={handleLogin}
            style={{ ...btnP, width: "100%", justifyContent: "center", background: `linear-gradient(135deg,${C.purple},${C.cyanDk})`, marginBottom: 16 }}
            disabled={loading}
          >
            {loading ? "Authenticating..." : "Login"}
          </button>
          <button onClick={() => onNavigate("login")} style={{ background: "none", border: "none", color: C.txM, fontSize: 13, cursor: "pointer", width: "100%" }}>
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
      const emailRegex = /^([a-zA-Z])(\d{2})(\d{4})@(lhr|isb|fsd|khi|pwr)\.nu\.edu\.pk$/i;
      const match = email.trim().match(emailRegex);
      if (!match) {
        throw new Error("Invalid campus email. Example: l240690@lhr.nu.edu.pk");
      }

      const letter = match[1].toLowerCase();
      const year = match[2];
      const campus = match[4].toLowerCase();
      const campusMap: Record<string, string> = { lhr: "l", isb: "i", fsd: "f", khi: "k", pwr: "p" };
      if (campusMap[campus] !== letter) {
        throw new Error("Roll number character does not match campus location.");
      }

      const computedSemester = (26 - parseInt(year, 10)) * 2;
      const finalSemester = computedSemester > 0 ? computedSemester : parseInt(semester, 10);

      const data = await api.post("/api/auth/register", { name, email, department: dept, semester: finalSemester, password });
      localStorage.setItem("uc_pending_user_id", data.userId);
      onNavigate("verifyStudent");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ height: "100vh", background: C.base, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, overflowY: "auto" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 70% 30%, rgba(139,92,246,0.06) 0%, transparent 60%)" }} />
      <div style={{ width: "100%", maxWidth: 460, position: "relative" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: `linear-gradient(135deg,${C.cyan},${C.purple})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <BookOpen size={18} color="#fff" />
            </div>
            <h1 style={{ fontSize: 22, fontWeight: 900, margin: 0, background: `linear-gradient(135deg,${C.cyanLt},${C.purple})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              UniConnect
            </h1>
          </div>
        </div>

        <div className="authCard" style={{ padding: 32 }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 28 }}>
            {[1, 2].map((s) => (
              <div key={s} style={{ flex: 1, height: 4, borderRadius: 2, background: step >= s ? C.cyan : C.border, transition: "background 0.3s" }} />
            ))}
          </div>

          {step === 1 ? (
            <>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: C.tx, marginTop: 0, marginBottom: 4 }}>Create account</h2>
              <p style={{ color: C.txM, fontSize: 13, marginBottom: 24 }}>Step 1 of 2 – Personal info</p>
              <FormField label="Full Name">
                <div style={{ position: "relative" }}>
                  <UserIcon size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
                  <input style={{ ...inp, paddingLeft: 34 }} value={form.name} onChange={(e) => upd("name", e.target.value)} placeholder="Your full name" />
                </div>
              </FormField>
              <FormField label="University Email">
                <div style={{ position: "relative" }}>
                  <Mail size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
                  <input style={{ ...inp, paddingLeft: 34 }} value={form.email} onChange={(e) => upd("email", e.target.value)} placeholder="yourname@university.edu" />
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
              <h2 style={{ fontSize: 20, fontWeight: 800, color: C.tx, marginTop: 0, marginBottom: 4 }}>Academic details</h2>
              <p style={{ color: C.txM, fontSize: 13, marginBottom: 24 }}>Step 2 of 2 – Verify your student status</p>
              <FormField label="Department">
                <div style={{ position: "relative" }}>
                  <Building size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
                  <select style={{ ...inp, paddingLeft: 34, appearance: "none" }} value={form.dept} onChange={(e) => upd("dept", e.target.value)}>
                    {depts.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </FormField>
              <FormField label="Current Semester">
                <div style={{ position: "relative" }}>
                  <GraduationCap size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.txM }} />
                  <select style={{ ...inp, paddingLeft: 34, appearance: "none" }} value={form.semester} onChange={(e) => upd("semester", e.target.value)}>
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
                <div style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "8px 12px", marginTop: 12, color: C.red, fontSize: 13 }}>
                  {error}
                </div>
              )}
            </>
          )}

          <div style={{ textAlign: "center", marginTop: 20 }}>
            <span style={{ color: C.txM, fontSize: 13 }}>Already have an account? </span>
            <button onClick={() => onNavigate("login")} style={{ background: "none", border: "none", color: C.cyan, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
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
    <div style={{ height: "100vh", background: C.base, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 400, position: "relative" }}>
        <div className="authCard" style={{ padding: 36, textAlign: "center" }}>
          <div style={{ width: 64, height: 64, borderRadius: 20, background: `${C.cyan}18`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
            <Mail size={28} color={C.cyan} />
          </div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: C.tx, margin: "0 0 8px" }}>Verify your email</h2>
          <p style={{ color: C.txM, fontSize: 14, marginBottom: 28, lineHeight: 1.6 }}>
            We've sent a 6-digit code to <strong style={{ color: C.txS }}>your@university.edu</strong>. Enter it below to verify your student status.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", marginBottom: 24 }}>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              maxLength={6}
              style={{
                width: "100%",
                height: 52,
                textAlign: "center",
                letterSpacing: 8,
                fontSize: 22,
                fontWeight: 700,
                background: C.depth,
                border: `1px solid ${C.borderLight}`,
                borderRadius: 10,
                color: C.tx,
              }}
              placeholder="000000"
            />
          </div>
          {error && (
            <div style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "8px 12px", marginBottom: 12, color: C.red, fontSize: 13 }}>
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
          <button style={{ background: "none", border: "none", color: C.txS, fontSize: 13, cursor: "pointer" }}>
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
    <div style={{ height: "100vh", background: C.base, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div className="authCard" style={{ padding: 36 }}>
          <div style={{ width: 52, height: 52, borderRadius: 16, background: `${C.amber}18`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
            <KeyRound size={24} color={C.amber} />
          </div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: C.tx, margin: "0 0 8px" }}>
            {sent ? "Check your email" : "Reset password"}
          </h2>
          {!sent ? (
            <>
              <p style={{ color: C.txM, fontSize: 13, marginBottom: 24 }}>
                Enter your university email and we'll send a reset link.
              </p>
              <FormField label="University Email">
                <input style={inp} placeholder="you@university.edu" value={email} onChange={(e) => setEmail(e.target.value)} />
              </FormField>
              {error && (
                <div style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "8px 12px", marginBottom: 12, color: C.red, fontSize: 13 }}>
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
              <p style={{ color: C.txM, fontSize: 13, marginBottom: 24, lineHeight: 1.6 }}>
                We've sent a password reset link to your email. Check your inbox and follow the instructions.
              </p>
              <button onClick={() => onNavigate("login")} style={{ ...btnP, width: "100%", justifyContent: "center" }}>
                Back to Sign In
              </button>
            </>
          )}
          <div style={{ textAlign: "center", marginTop: 16 }}>
            <button onClick={() => onNavigate("login")} style={{ background: "none", border: "none", color: C.txS, fontSize: 13, cursor: "pointer" }}>
              ← Back to login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
