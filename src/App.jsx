import { useState } from "react"
import {
  LayoutDashboard,
  Upload,
  FileText,
  Download,
  History as HistoryIcon,
  ShieldCheck,
  Mail,
  Phone,
  CreditCard,
  User,
  AlertTriangle,
  Database,
  Eye,
  Trash2,
  Search,
  Filter,
  CheckCircle,
  Clock,
  XCircle,
  Shield,
} from "lucide-react"

import {
  scanSummary,
  detectionStats,
  detectionDetails,
  reportsData,
  historyData,
} from "./data/mockData"

import Badge, { riskLevelVariant } from "./components/ui/Badge"
import Button from "./components/ui/Button"
import DetectionTable from "./components/results/DetectionTable"

function statusVariant(status) {
  switch (status) {
    case "Completed":
      return "green"
    case "Processing":
      return "amber"
    case "Failed":
      return "red"
    default:
      return "gray"
  }
}

const STATUS_ICON = {
  Completed: CheckCircle,
  Processing: Clock,
  Failed: XCircle,
}

const DETECTION_ICON = {
  emails: { Icon: Mail, color: "text-blue-600", bg: "bg-blue-50", border: "border-t-blue-500" },
  phoneNumbers: { Icon: Phone, color: "text-green-600", bg: "bg-green-50", border: "border-t-green-500" },
  aadhaarNumbers: { Icon: Shield, color: "text-purple-600", bg: "bg-purple-50", border: "border-t-purple-500" },
  panNumbers: { Icon: FileText, color: "text-orange-600", bg: "bg-orange-50", border: "border-t-orange-500" },
  creditCards: { Icon: CreditCard, color: "text-red-600", bg: "bg-red-50", border: "border-t-red-500" },
  names: { Icon: User, color: "text-teal-600", bg: "bg-teal-50", border: "border-t-teal-500" },
}

function App() {
  const [activePage, setActivePage] = useState("dashboard")

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white p-6 flex flex-col">
        <div className="flex items-center gap-3 px-2 mb-10">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-md">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">
            Data Classify Pro
          </h1>
        </div>

        <nav className="space-y-2 flex-1">
          <div
            onClick={() => setActivePage("dashboard")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 ${
              activePage === "dashboard"
                ? "bg-blue-600 shadow-md"
                : "hover:bg-slate-800 text-slate-300 hover:text-white"
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </div>

          <div
            onClick={() => setActivePage("scan")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 ${
              activePage === "scan"
                ? "bg-blue-600 shadow-md"
                : "hover:bg-slate-800 text-slate-300 hover:text-white"
            }`}
          >
            <Upload className="w-5 h-5" />
            Scan Data
          </div>

          <div
            onClick={() => setActivePage("results")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 ${
              activePage === "results"
                ? "bg-blue-600 shadow-md"
                : "hover:bg-slate-800 text-slate-300 hover:text-white"
            }`}
          >
            <FileText className="w-5 h-5" />
            Results
          </div>

          <div
            onClick={() => setActivePage("reports")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 ${
              activePage === "reports"
                ? "bg-blue-600 shadow-md"
                : "hover:bg-slate-800 text-slate-300 hover:text-white"
            }`}
          >
            <Download className="w-5 h-5" />
            Reports
          </div>

          <div
            onClick={() => setActivePage("history")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 ${
              activePage === "history"
                ? "bg-blue-600 shadow-md"
                : "hover:bg-slate-800 text-slate-300 hover:text-white"
            }`}
          >
            <HistoryIcon className="w-5 h-5" />
            History
          </div>
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-800 text-center">
          <p className="text-xs font-medium text-slate-400">AI Powered</p>
          <p className="text-xs text-slate-600 mt-1">Version 1.0</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10">

        {activePage === "dashboard" && (
          <>
            <h2 className="text-4xl font-bold tracking-tight text-gray-800 mb-2">
              Dashboard
            </h2>

            <p className="text-gray-500 mb-10">
              Monitor and manage your sensitive data classifications.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                  <Database className="w-5 h-5 text-blue-600" />
                </div>
                <p className="text-gray-500 text-sm">Total Scans</p>
                <h3 className="text-3xl font-bold mt-1 text-gray-800">24</h3>
                <p className="text-xs text-gray-400 mt-1">All time scans</p>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="w-11 h-11 rounded-xl bg-purple-50 flex items-center justify-center mb-4">
                  <FileText className="w-5 h-5 text-purple-600" />
                </div>
                <p className="text-gray-500 text-sm">Sensitive Files</p>
                <h3 className="text-3xl font-bold mt-1 text-gray-800">8</h3>
                <p className="text-xs text-gray-400 mt-1">Flagged for review</p>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="w-11 h-11 rounded-xl bg-red-50 flex items-center justify-center mb-4">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
                <p className="text-gray-500 text-sm">High Risk</p>
                <h3 className="text-3xl font-bold mt-1 text-gray-800">3</h3>
                <p className="text-xs text-gray-400 mt-1">Requires Immediate Attention</p>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-md border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center mb-4">
                  <LayoutDashboard className="w-5 h-5 text-green-600" />
                </div>
                <p className="text-gray-500 text-sm">Data Sources</p>
                <h3 className="text-3xl font-bold mt-1 text-gray-800">5</h3>
                <p className="text-xs text-gray-400 mt-1">Connected sources</p>
              </div>
            </div>
          </>
        )}

        {activePage === "scan" && (
          <>
            <h2 className="text-4xl font-bold tracking-tight text-gray-800 mb-2">
              Scan Data
            </h2>

            <p className="text-gray-500 mb-10">
              Upload a file to scan and classify sensitive information.
            </p>

            <div className="bg-white border-2 border-dashed border-gray-300 rounded-2xl p-16 text-center hover:border-blue-400 hover:bg-blue-50/40 transition-all duration-300">
              <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-blue-50 flex items-center justify-center">
                <Upload className="w-8 h-8 text-blue-600" />
              </div>

              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                Drag & Drop Files
              </h3>

              <p className="text-gray-500 mb-1">
                or Browse Files
              </p>

              <p className="text-gray-400 text-sm mb-6">
                Select a CSV, JSON, or text file for classification.
              </p>

              <input
                type="file"
                className="block mx-auto text-gray-600"
              />

              <div className="flex flex-wrap justify-center gap-2 mt-6 mb-8">
                <Badge variant="gray">CSV</Badge>
                <Badge variant="gray">JSON</Badge>
                <Badge variant="gray">TXT</Badge>
                <Badge variant="gray">XLSX</Badge>
                <Badge variant="gray">PDF</Badge>
              </div>

              <button
                onClick={() => setActivePage("results")}
                className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all duration-200 shadow-sm hover:shadow-lg"
              >
                Start Scan
              </button>
            </div>
          </>
        )}

        {activePage === "results" && (
          <>
            <h2 className="text-4xl font-bold tracking-tight text-gray-800 mb-2">
              Scan Results
            </h2>

            <p className="text-gray-500 mb-6">
              Review the sensitive information detected in your uploaded file.
            </p>

            {/* Success banner */}
            <div className="flex items-center gap-3 bg-green-50 border border-green-200 text-green-700 rounded-xl px-5 py-4 mb-8">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Scan completed successfully</span>
            </div>

            {/* Scan Summary */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-10 mb-10">
              <h3 className="text-2xl font-bold text-gray-800 mb-8">
                Scan Summary
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12">
                <div>
                  <p className="text-gray-500 text-sm mb-1">
                    File Name
                  </p>
                  <p className="text-xl font-semibold text-gray-800 break-all">
                    {scanSummary.fileName}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 text-sm mb-1">
                    Scan Status
                  </p>

                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-100 text-green-700 font-semibold">
                    <CheckCircle className="w-4 h-4" />
                    {scanSummary.scanStatus}
                  </span>
                </div>

                <div>
                  <p className="text-gray-500 text-sm mb-1">
                    Scan Time
                  </p>
                  <p className="text-xl font-semibold text-gray-800">
                    ⏱ {scanSummary.scanTime}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 text-sm mb-1">
                    Risk Level
                  </p>

                  <Badge variant={riskLevelVariant(scanSummary.riskLevel)}>
                    🔴 {scanSummary.riskLevel}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Sensitive Data Cards */}
            <h3 className="text-2xl font-bold mb-5 text-gray-800">
              Sensitive Data Detected
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-10">
              {detectionStats.map((item) => {
                const meta = DETECTION_ICON[item.key] || DETECTION_ICON.names
                const Icon = meta.Icon
                return (
                  <div
                    key={item.key}
                    className={`bg-white rounded-2xl shadow-md border border-gray-100 border-t-4 ${meta.border} p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}
                  >
                    <div className={`w-11 h-11 rounded-xl ${meta.bg} flex items-center justify-center mb-4`}>
                      <Icon className={`w-5 h-5 ${meta.color}`} />
                    </div>
                    <p className="text-gray-500">{item.label}</p>
                    <h3 className="text-3xl font-bold mt-1 text-gray-800">
                      {item.count}
                    </h3>
                  </div>
                )
              })}
            </div>

            <h3 className="text-2xl font-bold mb-5 text-gray-800">
              Detection Details
            </h3>

            <DetectionTable rows={detectionDetails} />

            <div className="flex gap-4 mt-8">
              <Button onClick={() => console.log("Download Report clicked")}>
                <FileText className="w-4 h-4" />
                Download Report
              </Button>

              <Button
                variant="secondary"
                onClick={() => setActivePage("scan")}
              >
                Scan Another File
              </Button>
            </div>
          </>
        )}

        {activePage === "reports" && (
          <>
            <h2 className="text-4xl font-bold tracking-tight text-gray-800 mb-2">
              Reports
            </h2>

            <p className="text-gray-500 mb-10">
              Manage and download previously generated scan reports.
            </p>

            {/* Search + Filter */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 mb-8">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by file name..."
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-300 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="relative md:w-48">
                  <Filter className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <select
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-300 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                    defaultValue="All"
                  >
                    <option value="All">All</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Reports Table */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 sticky top-0 z-10">
                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        File Name
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Date
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Risk
                      </th>
                      <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Download
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportsData.map((report, idx) => (
                      <tr
                        key={report.id}
                        className={`hover:bg-blue-50 transition-colors duration-200 ${
                          idx !== reportsData.length - 1 ? "border-b border-gray-200" : ""
                        }`}
                      >
                        <td className="px-6 py-4 text-sm font-medium text-gray-800">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-gray-400" />
                            {report.filename}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {report.date}
                        </td>
                        <td className="px-6 py-4">
                          <Badge variant={riskLevelVariant(report.risk)}>
                            {report.risk}
                          </Badge>
                        </td>
                        <td className="px-6 py-4">
                          <Button
                            variant="secondary"
                            onClick={() => console.log("Downloading report")}
                          >
                            <Download className="w-4 h-4" />
                            Download
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {activePage === "history" && (
          <>
            <h2 className="text-4xl font-bold tracking-tight text-gray-800 mb-2">
              History
            </h2>

            <p className="text-gray-500 mb-10">
              View previously scanned files and manage scan history.
            </p>

            {/* Search + Filter */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 mb-8">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search scan history..."
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-300 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="relative md:w-48">
                  <Filter className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <select
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-300 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none"
                    defaultValue="All"
                  >
                    <option value="All">All</option>
                    <option value="Completed">Completed</option>
                    <option value="Processing">Processing</option>
                    <option value="Failed">Failed</option>
                  </select>
                </div>
              </div>
            </div>

            {historyData.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-12 text-center">
                <p className="text-gray-500 mb-6">
                  No scan history found.
                </p>
                <Button
                  variant="secondary"
                  onClick={() => setActivePage("scan")}
                >
                  Start New Scan
                </Button>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50 sticky top-0 z-10">
                        <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                          File Name
                        </th>
                        <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Date
                        </th>
                        <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Time
                        </th>
                        <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Risk
                        </th>
                        <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Status
                        </th>
                        <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {historyData.map((entry, idx) => {
                        const StatusIcon = STATUS_ICON[entry.status] || CheckCircle
                        return (
                          <tr
                            key={entry.id}
                            className={`hover:bg-blue-50 transition-colors duration-200 ${
                              idx !== historyData.length - 1 ? "border-b border-gray-200" : ""
                            }`}
                          >
                            <td className="px-6 py-4 text-sm font-medium text-gray-800">
                              <div className="flex items-center gap-2">
                                <FileText className="w-4 h-4 text-gray-400" />
                                {entry.filename}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">
                              {entry.date}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">
                              {entry.time}
                            </td>
                            <td className="px-6 py-4">
                              <Badge variant={riskLevelVariant(entry.risk)}>
                                {entry.risk}
                              </Badge>
                            </td>
                            <td className="px-6 py-4">
                              <Badge variant={statusVariant(entry.status)}>
                                <span className="flex items-center gap-1">
                                  <StatusIcon className="w-3 h-3" />
                                  {entry.status}
                                </span>
                              </Badge>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex gap-2">
                                <Button onClick={() => console.log("Viewing scan")}>
                                  <Eye className="w-4 h-4" />
                                  View
                                </Button>
                                <Button
                                  variant="secondary"
                                  onClick={() => console.log("Deleting scan")}
                                >
                                  <Trash2 className="w-4 h-4" />
                                  Delete
                                </Button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}

      </main>
    </div>
  )
}

export default App