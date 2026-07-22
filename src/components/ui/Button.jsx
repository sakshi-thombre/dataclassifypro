// src/components/ui/Button.jsx
//
// Reusable button. `onClick` is left for the caller to wire up later
// (backend calls, navigation, etc.) — by default it just logs to console.

export default function Button({
  variant = "primary",
  onClick,
  children,
  className = "",
  ...props
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-200 hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2"

  const variants = {
    primary:
      "bg-blue-600 text-white shadow-sm hover:bg-blue-700 hover:shadow-lg focus:ring-blue-500 active:bg-blue-800",
    secondary:
      "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 hover:border-slate-400 focus:ring-slate-400",
  }

  return (
    <button
      type="button"
      onClick={onClick ?? (() => console.log(`${children} clicked`))}
      className={`${base} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}