import { useState } from "react"

import {
  scanSummary,
  detectionStats,
  detectionDetails,
} from "./data/mockData"

import Badge, {
  riskLevelVariant
} from "./components/ui/Badge"

import Button from "./components/ui/Button"

import DetectionTable from "./components/results/DetectionTable"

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
            className={`px-4 py-3 rounded-lg cursor-pointer ${
              activePage === "dashboard"
                ? "bg-blue-600"
                : "hover:bg-slate-800"
            }`}
          >
            Dashboard
          </div>

          <div
            onClick={() => setActivePage("scan")}
            className={`px-4 py-3 rounded-lg cursor-pointer ${
              activePage === "scan"
                ? "bg-blue-600"
                : "hover:bg-slate-800"
            }`}
          >
            Scan Data
          </div>

          <div
            onClick={() => setActivePage("results")}
            className={`px-4 py-3 rounded-lg cursor-pointer ${
              activePage === "results"
                ? "bg-blue-600"
                : "hover:bg-slate-800"
            }`}
          >
            Results
          </div>

          <div className="px-4 py-3 hover:bg-slate-800 rounded-lg cursor-pointer">
            Reports
          </div>

          <div className="px-4 py-3 hover:bg-slate-800 rounded-lg cursor-pointer">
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

            <div className="grid grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-xl shadow">
                <p className="text-gray-500">Total Scans</p>
                <h3 className="text-3xl font-bold mt-2">24</h3>
              </div>

              <div className="bg-white p-6 rounded-xl shadow">
                <p className="text-gray-500">Sensitive Files</p>
                <h3 className="text-3xl font-bold mt-2">8</h3>
              </div>

              <div className="bg-white p-6 rounded-xl shadow">
                <p className="text-gray-500">High Risk</p>
                <h3 className="text-3xl font-bold mt-2">3</h3>
              </div>

              <div className="bg-white p-6 rounded-xl shadow">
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
<div className="bg-white rounded-2xl shadow p-8 mb-10 border border-gray-200">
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

            <div className="grid grid-cols-3 gap-6 mb-10">
              {detectionStats.map((item) => (
                <div
                  key={item.key}
                  className="bg-white rounded-xl shadow p-6"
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
              <Button
                onClick={() => console.log("Download Report clicked")}
              >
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

      </main>
    </div>
  )
}

export default App