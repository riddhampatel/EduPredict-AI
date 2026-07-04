type Props = {
  label: string
  value: string | number
  tone?: 'default' | 'danger' | 'success'
}

const toneStyles: Record<NonNullable<Props['tone']>, string> = {
  default: 'bg-white text-slate-900',
  danger: 'bg-red-50 text-red-700',
  success: 'bg-emerald-50 text-emerald-700',
}

export const KpiCard = ({ label, value, tone = 'default' }: Props) => {
  return (
    <article
      role="listitem"
      tabIndex={0}
      aria-label={`${label}: ${value}`}
      className={`rounded-xl border border-slate-200 p-4 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-300 ${toneStyles[tone]}`}
    >
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold" aria-hidden="true">{value}</p>
    </article>
  )
}
