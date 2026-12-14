import { Modal } from "./index";
import { C } from "../../styles/theme";

// Displays Privacy Policy and Terms & Conditions modals
export function LegalModal({
  type,
  onClose,
}: {
  type: "privacy" | "terms" | null;
  onClose: () => void;
}) {
  if (!type) return null;

  return (
    <Modal
      title={type === "privacy" ? "Privacy Policy" : "Terms & Conditions"}
      onClose={onClose}
      width={560}
    >
      {type === "privacy" ? (
        <div style={{ fontSize: 13, color: C.txS, lineHeight: 1.65, display: "flex", flexDirection: "column", gap: 12 }}>
          <p style={{ margin: 0 }}>
            <strong>1. Data We Collect:</strong> UniConnect stores only your university email, display name,
            department, semester, study group memberships, resource listings, and direct messages needed to
            operate campus collaboration features.
          </p>
          <p style={{ margin: 0 }}>
            <strong>2. How We Use Your Data:</strong> Account details are used solely for authentication,
            matching study partners, coordinating resource loans, and moderating campus safety reports.
          </p>
          <p style={{ margin: 0 }}>
            <strong>3. Access & Security:</strong> Passwords are hashed with bcrypt, API routes enforce JWT
            authentication and ownership checks, campus administrators cannot read private student messages,
            and your data is never sold or shared with third-party advertisers.
          </p>
          <p style={{ margin: 0 }}>
            <strong>4. Your Controls:</strong> You can update your profile, adjust visibility settings, or
            change your password at any time from your Profile page.
          </p>
        </div>
      ) : (
        <div style={{ fontSize: 13, color: C.txS, lineHeight: 1.65, display: "flex", flexDirection: "column", gap: 12 }}>
          <p style={{ margin: 0 }}>
            <strong>1. Campus Eligibility:</strong> UniConnect accounts are restricted to verified university
            students and authorized campus administrators.
          </p>
          <p style={{ margin: 0 }}>
            <strong>2. Responsible Lending:</strong> Borrowers must return shared textbooks, notes, and
            equipment on time and in the condition received. Handovers should take place in public campus areas.
          </p>
          <p style={{ margin: 0 }}>
            <strong>3. Acceptable Conduct:</strong> Harassment, spam, unauthorized access attempts, or posting
            misleading listings are prohibited and may result in account suspension by campus admins.
          </p>
          <p style={{ margin: 0 }}>
            <strong>4. Platform Availability:</strong> UniConnect is provided for academic collaboration;
            administrators reserve the right to moderate content that violates campus guidelines.
          </p>
        </div>
      )}
    </Modal>
  );
}
