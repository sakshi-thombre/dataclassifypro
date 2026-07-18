// src/components/ui/Badge.jsx
//
// Small reusable pill badge. Used for the Risk Level indicator and for
// per-row confidence indicators in the detection table.

const VARIANT_STYLES = {
  red: "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200",
  amber: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200",
  green: "bg-green-50 text-green-700 ring-1 ring-inset ring-green-200",
  blue: "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200",
  gray: "bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200",
};

export default function Badge({ variant = "gray", children, className = "" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${VARIANT_STYLES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

// Helper: maps a risk level string to a badge variant.
export function riskLevelVariant(riskLevel) {
  switch (riskLevel) {
    case "High":
      return "red";
    case "Medium":
      return "amber";
    case "Low":
      return "green";
    default:
      return "gray";
  }
}

// Helper: maps a confidence percentage to a badge variant.
export function confidenceVariant(confidence) {
  if (confidence >= 97) return "green";
  if (confidence >= 90) return "blue";
  return "amber";
}