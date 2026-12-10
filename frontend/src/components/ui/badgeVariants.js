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