// src/data/mockData.js
//
// Mock data for the Scan Results, Reports, and History pages.
// Replace these exports with real API responses later — the shapes are
// intentionally kept flat and simple so swapping in fetched data requires
// no changes to the components that consume them.

// ---- Scan summary (top cards) ----
export const scanSummary = {
  fileName: "customer_data.csv",
  scanStatus: "Completed",
  scanTime: "2.4 seconds",
  riskLevel: "High", // "Low" | "Medium" | "High"
}

// ---- Sensitive data detected (count cards) ----
export const detectionStats = [
  { key: "emails", label: "Emails", count: 15 },
  { key: "phoneNumbers", label: "Phone Numbers", count: 8 },
  { key: "aadhaarNumbers", label: "Aadhaar Numbers", count: 3 },
  { key: "panNumbers", label: "PAN Numbers", count: 2 },
  { key: "creditCards", label: "Credit Cards", count: 0 },
  { key: "names", label: "Names", count: 27 },
]

// ---- Detection details table ----
// Values are already masked — never store/display raw sensitive data.
export const detectionDetails = [
  { id: 1, type: "Email", value: "john***@gmail.com", confidence: 98 },
  { id: 2, type: "Phone", value: "98******21", confidence: 96 },
  { id: 3, type: "Aadhaar", value: "XXXX XXXX 1234", confidence: 99 },
  { id: 4, type: "PAN", value: "ABCDE****F", confidence: 95 },
  { id: 5, type: "Name", value: "John D.", confidence: 97 },
]

// ---- Reports list ----
// Each report is a previously generated scan report.
export const reportsData = [
  { id: 1, filename: "customer_data.csv", date: "Today", risk: "High" },
  { id: 2, filename: "employee_records.xlsx", date: "Yesterday", risk: "Medium" },
  { id: 3, filename: "vendor_list.csv", date: "12 Jul", risk: "Low" },
  { id: 4, filename: "transaction_logs.json", date: "10 Jul", risk: "High" },
  { id: 5, filename: "marketing_leads.csv", date: "8 Jul", risk: "Medium" },
  { id: 6, filename: "survey_responses.csv", date: "5 Jul", risk: "Low" },
]

// ---- Scan history list ----
// Each entry is a previously run scan, including its outcome status.
export const historyData = [
  {
    id: 1,
    filename: "customer_data.csv",
    date: "Today",
    time: "2:45 PM",
    risk: "High",
    status: "Completed"
  },
  {
    id: 2,
    filename: "employee_records.xlsx",
    date: "Yesterday",
    time: "11:10 AM",
    risk: "Medium",
    status: "Completed"
  },
  {
    id: 3,
    filename: "vendor_list.csv",
    date: "12 Jul",
    time: "5:20 PM",
    risk: "Low",
    status: "Failed"
  },
  {
    id: 4,
    filename: "transaction_logs.json",
    date: "10 Jul",
    time: "8:30 AM",
    risk: "High",
    status: "Completed"
  },
  {
    id: 5,
    filename: "marketing_leads.csv",
    date: "8 Jul",
    time: "6:15 PM",
    risk: "Medium",
    status: "Processing"
  }
]