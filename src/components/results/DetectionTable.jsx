// src/components/results/DetectionTable.jsx
//
// Renders the detected sensitive-data rows in a responsive, professional
// table. Values passed in must already be masked — this component does
// not perform masking itself, it only displays whatever string it receives.

import { Mail, Phone, Shield, FileText, User } from "lucide-react"
import Badge, { confidenceVariant } from "../ui/Badge"

const TYPE_ICON = {
  Email: Mail,
  Phone: Phone,
  Aadhaar: Shield,
  PAN: FileText,
  Name: User,
}

function TypeIcon({ type }) {
  const Icon = TYPE_ICON[type] || FileText
  return <Icon className="w-4 h-4 text-slate-400" />
}

export default function DetectionTable({ rows }) {
  return (
    <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
      {/* Desktop / tablet: table layout */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50 sticky top-0 z-10">
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Type
              </th>
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Detected Value
              </th>
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Confidence
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr
                key={row.id}
                className={`transition-colors duration-200 hover:bg-blue-50 ${
                  idx !== rows.length - 1 ? "border-b border-slate-100" : ""
                }`}
              >
                <td className="px-6 py-4 text-sm font-medium text-slate-900">
                  <div className="flex items-center gap-2">
                    <TypeIcon type={row.type} />
                    {row.type}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-slate-600 font-mono">{row.value}</td>
                <td className="px-6 py-4">
                  <Badge variant={confidenceVariant(row.confidence)}>{row.confidence}%</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked card layout */}
      <div className="sm:hidden divide-y divide-slate-100">
        {rows.map((row) => (
          <div key={row.id} className="px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <TypeIcon type={row.type} />
                {row.type}
              </span>
              <Badge variant={confidenceVariant(row.confidence)}>{row.confidence}%</Badge>
            </div>
            <p className="mt-1 text-sm text-slate-600 font-mono">{row.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}