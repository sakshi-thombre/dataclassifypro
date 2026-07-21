import { useState } from "react"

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

function App() {
  const [activePage, setActivePage] = useState("dashboard")

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white p-6">
        <h1 className="text-2xl font-bold mb-10">
          Data Classify Pro
        </h1>

        <nav className="space-y-4">
          <div
            onClick={() => setActivePage("dashboard")}
            className={`px-4 py-3 rounded-lg cursor-pointer transition-colors duration-150 ${
              activePage === "dashboard" ? "bg-blue-600" : "hover:bg-slate-800"
            }`}
          >
            Dashboard
          </div>

          <div
            onClick={() => setActivePage("scan")}
            className={`px-4 py-3 rounded-lg cursor-pointer transition-colors duration-150 ${
              activePage === "scan" ? "bg-blue-600" : "hover:bg-slate-800"
            }`}
          >
            Scan Data
          </div>

          <div
            onClick={() => setActivePage("results")}
            className={`px-4 py-3 rounded-lg cursor-pointer transition-colors duration-150 ${
              activePage === "results" ? "bg-blue-600" : "hover:bg-slate-800"
            }`}
          >
            Results
          </div>

          <div
            onClick={() => setActivePage("reports")}
            className={`px-4 py-3 rounded-lg cursor-pointer transition-colors duration-150 ${
              activePage === "reports" ? "bg-blue-600" : "hover:bg-slate-800"
            }`}
          >
            Reports
          </div>

          <div
            onClick={() => setActivePage("history")}
            className={`px-4 py-3 rounded-lg cursor-pointer transition-colors duration-150 ${
              activePage === "history" ? "bg-blue-600" : "hover:bg-slate-800"
            }`}
          >
            History
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10">

        {activePage === "dashboard" && (
          <>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              Dashboard
            </h2>

            <p className="text-gray-500 mb-8">
              Monitor and manage your sensitive data classifications.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-md">
                <p className="text-gray-500">Total Scans</p>
                <h3 className="text-3xl font-bold mt-2">24</h3>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-md">
                <p className="text-gray-500">Sensitive Files</p>
                <h3 className="text-3xl font-bold mt-2">8</h3>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-md">
                <p className="text-gray-500">High Risk</p>
                <h3 className="text-3xl font-bold mt-2">3</h3>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-md">
                <p className="text-gray-500">Data Sources</p>
                <h3 className="text-3xl font-bold mt-2">5</h3>
              </div>
            </div>
          </>
        )}

        {activePage === "scan" && (
          <>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              Scan Data
            </h2>

            <p className="text-gray-500 mb-8">
              Upload a file to scan and classify sensitive information.
            </p>

            <div className="bg-white border-2 border-dashed border-gray-300 rounded-xl p-12 text-center">
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                Upload your data file
              </h3>

              <p className="text-gray-500 mb-6">
                Select a CSV, JSON, or text file for classification.
              </p>

              <input
                type="file"
                className="block mx-auto text-gray-600"
              />

              <button
                onClick={() => setActivePage("results")}
                className="mt-6 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
              >
                Start Scan
              </button>
            </div>
          </>
        )}

        {activePage === "results" && (
          <>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              Scan Results
            </h2>

            <p className="text-gray-500 mb-8">
              Review the sensitive information detected in your uploaded file.
            </p>

            {/* Scan Summary */}
            <div className="bg-white rounded-2xl shadow-md p-8 mb-10 border border-gray-200">
              <h3 className="text-2xl font-bold text-gray-800 mb-6">
                Scan Summary
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-12">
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

                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-green-700 font-semibold">
                    ✅ {scanSummary.scanStatus}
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
            <h3 className="text-2xl font-bold mb-5">
              Sensitive Data Detected
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-10">
              {detectionStats.map((item) => (
                <div
                  key={item.key}
                  className="bg-white rounded-xl shadow-md p-6"
                >
                  <p className="text-gray-500">{item.label}</p>
                  <h3 className="text-3xl font-bold mt-2">
                    {item.count}
                  </h3>
                </div>
              ))}
            </div>

            <h3 className="text-2xl font-bold mb-5">
              Detection Details
            </h3>

            <DetectionTable rows={detectionDetails} />

            <div className="flex gap-4 mt-8">
              <Button onClick={() => console.log("Download Report clicked")}>
                📄 Download Report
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
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              Reports
            </h2>

            <p className="text-gray-500 mb-8">
              Manage and download previously generated scan reports.
            </p>

            {/* Search + Filter */}
            <div className="bg-white rounded-2xl shadow-md p-6 mb-8 border border-gray-200">
              <div className="flex flex-col md:flex-row gap-4">
                <input
                  type="text"
                  placeholder="Search by file name..."
                  className="flex-1 px-4 py-3 rounded-lg border border-gray-300 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <select
                  className="px-4 py-3 rounded-lg border border-gray-300 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 md:w-48"
                  defaultValue="All"
                >
                  <option value="All">All</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>

            {/* Reports Table */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50">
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
                          {report.filename}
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
                            📄 Download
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
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              History
            </h2>

            <p className="text-gray-500 mb-8">
              View previously scanned files and manage scan history.
            </p>

            {/* Search + Filter */}
            <div className="bg-white rounded-2xl shadow-md p-6 mb-8 border border-gray-200">
              <div className="flex flex-col md:flex-row gap-4">
                <input
                  type="text"
                  placeholder="Search scan history..."
                  className="flex-1 px-4 py-3 rounded-lg border border-gray-300 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <select
                  className="px-4 py-3 rounded-lg border border-gray-300 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 md:w-48"
                  defaultValue="All"
                >
                  <option value="All">All</option>
                  <option value="Completed">Completed</option>
                  <option value="Processing">Processing</option>
                  <option value="Failed">Failed</option>
                </select>
              </div>
            </div>

            {historyData.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-12 text-center">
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
              <div className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50">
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
                      {historyData.map((entry, idx) => (
                        <tr
                          key={entry.id}
                          className={`hover:bg-blue-50 transition-colors duration-200 ${
                            idx !== historyData.length - 1 ? "border-b border-gray-200" : ""
                          }`}
                        >
                          <td className="px-6 py-4 text-sm font-medium text-gray-800">
                            {entry.filename}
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
                              {entry.status}
                            </Badge>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex gap-2">
                              <Button onClick={() => console.log("Viewing scan")}>
                                View
                              </Button>
                              <Button
                                variant="secondary"
                                onClick={() => console.log("Deleting scan")}
                              >
                                Delete
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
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