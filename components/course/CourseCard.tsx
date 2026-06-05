import Image from "next/image"
import Link from "next/link"
import type { Course } from "@/type"
import { RatingStars } from "@/components/shared/RatingStars"
import { CourseBadge } from "@/components/shared/CourseBadge"
import { ProgressBar } from "@/components/shared/ProgressBar"
import { WishlistButton } from "@/components/course/WishlistButton"
import { formatPrice, formatDuration } from "@/lib/utils"

interface CourseCardProps {
  course: Course
  compact?: boolean
  showProgress?: boolean
  progress?: number
  wishlistable?: boolean
  wishlisted?: boolean
}

export function CourseCard({
  course,
  compact = false,
  showProgress = false,
  progress = 0,
  wishlistable = false,
  wishlisted = false,
}: CourseCardProps) {
  if (compact) {
    return (
      <Link
        href={`/courses/${course.slug}`}
        className="group flex gap-4 bg-surface-container border border-outline-variant rounded-2xl p-3 hover:border-primary/50 hover:shadow-[0_4px_20px_rgba(82,155,119,0.08)] transition-all"
      >
        <div className="relative aspect-video w-32 shrink-0 rounded-xl overflow-hidden">
          <Image
            src={course.thumbnailUrl}
            alt={course.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors line-clamp-2">
            {course.title}
          </h3>
          <p className="text-xs text-on-surface-variant mt-1">
            {course.instructor.fullName}
          </p>
          {showProgress && (
            <div className="mt-2">
              <ProgressBar value={progress} size="sm" showLabel />
            </div>
          )}
        </div>
      </Link>
    )
  }

  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group bg-surface-container border border-outline-variant rounded-2xl p-4 hover:border-primary/50 hover:shadow-[0_8px_30px_rgba(82,155,119,0.12)] transition-all flex flex-col gap-4"
    >
      {/* Thumbnail */}
      <div className="relative aspect-video rounded-xl overflow-hidden shrink-0">
        <Image
          src={course.thumbnailUrl}
          alt={course.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3">
          <CourseBadge label={course.category.name} variant="category" />
        </div>
        {wishlistable && (
          <WishlistButton courseId={course.id} initialActive={wishlisted} />
        )}
        {showProgress && (
          <div className="absolute bottom-0 left-0 right-0 px-3 pb-2">
            <ProgressBar value={progress} size="sm" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 gap-2">
        <h3 className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors line-clamp-2">
          {course.title}
        </h3>

        <p className="text-xs text-on-surface-variant">
          {course.instructor.fullName}
        </p>

        <div className="flex items-center gap-2 mt-1">
          <RatingStars rating={course.rating} size="sm" />
          <span className="text-xs text-on-surface-variant">
            {course.rating.toFixed(1)}
          </span>
        </div>

        <div className="flex items-center justify-between mt-auto pt-2 border-t border-outline-variant/30">
          <span className="text-sm font-bold text-on-surface">
            {formatPrice(course.price)}
          </span>
          {course.isFree && (
            <CourseBadge label="Free" variant="free" />
          )}
          <span className="text-xs text-on-surface-variant">
            {formatDuration(course.totalDuration)}
          </span>
        </div>
      </div>
    </Link>
  )
}

export default CourseCard
