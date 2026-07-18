// src/data/mockData.js
//
// Mock data for the Scan Results page.
// Replace these exports with real API responses later — the shapes are
// intentionally kept flat and simple so swapping in fetched data requires
// no changes to the components that consume them.

// ---- Scan summary (top cards) ----
export const scanSummary = {
  fileName: "customer_data.csv",
  scanStatus: "Completed",
  scanTime: "2.4 seconds",
  riskLevel: "High", // "Low" | "Medium" | "High"
};

// ---- Sensitive data detected (count cards) ----
export const detectionStats = [
  { key: "emails", label: "Emails", count: 15 },
  { key: "phoneNumbers", label: "Phone Numbers", count: 8 },
  { key: "aadhaarNumbers", label: "Aadhaar Numbers", count: 3 },
  { key: "panNumbers", label: "PAN Numbers", count: 2 },
  { key: "creditCards", label: "Credit Cards", count: 0 },
  { key: "names", label: "Names", count: 27 },
];

// ---- Detection details table ----
// Values are already masked — never store/display raw sensitive data.
export const detectionDetails = [
  { id: 1, type: "Email", value: "john***@gmail.com", confidence: 98 },
  { id: 2, type: "Phone", value: "98******21", confidence: 96 },
  { id: 3, type: "Aadhaar", value: "XXXX XXXX 1234", confidence: 99 },
  { id: 4, type: "PAN", value: "ABCDE****F", confidence: 95 },
  { id: 5, type: "Name", value: "John D.", confidence: 97 },
];