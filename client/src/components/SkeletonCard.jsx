export default function SkeletonCard() {
  return (
    <div className="bg-[#0d0d18] border border-white/6 rounded-2xl p-5
                    flex items-center gap-4 animate-pulse">
      {/* Icon */}
      <div className="w-11 h-11 rounded-xl bg-white/4 shrink-0" />

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="h-4 bg-white/4 rounded-lg w-48 mb-2" />
        <div className="h-3 bg-white/3 rounded-lg w-32" />
      </div>

      {/* Badge */}
      <div className="h-7 bg-white/4 rounded-lg w-24 shrink-0" />
    </div>
  );
}