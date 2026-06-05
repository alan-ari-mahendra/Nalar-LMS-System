export function CourseCardSkeleton() {
  return (
    <div className="bg-surface-container border border-outline-variant rounded-2xl p-4 animate-pulse flex flex-col gap-4">
      {/* Thumbnail */}
      <div className="aspect-video bg-surface-container-high rounded-xl" />

      {/* Content */}
      <div className="space-y-3 flex-1 flex flex-col">
        <div className="h-4 bg-surface-container-high rounded w-3/4" />
        <div className="h-3 bg-surface-container-high rounded w-1/2" />
        <div className="h-3 bg-surface-container-high rounded w-1/3" />
        <div className="flex justify-between pt-2 border-t border-outline-variant/30 mt-auto">
          <div className="h-4 bg-surface-container-high rounded w-20" />
          <div className="h-3 bg-surface-container-high rounded w-12" />
        </div>
      </div>
    </div>
  )
}

export default CourseCardSkeleton
