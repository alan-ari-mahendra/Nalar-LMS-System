"use server"

import { prisma } from "@/lib/db"
import { requireAuth } from "@/lib/auth/guards"

type SummaryResult =
  | { success: true; summary: string }
  | { success: false; error: string }

export async function getLessonSummary(lessonId: string): Promise<SummaryResult> {
  try {
    const user = await requireAuth()

    // Find the lesson and get its content/description + verify chapter/course
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        chapter: {
          select: {
            courseId: true,
          },
        },
      },
    })

    if (!lesson) {
      return { success: false, error: "Lesson not found" }
    }

    const courseId = lesson.chapter.courseId

    // Verify enrollment
    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: user.id, courseId } },
    })

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { instructorId: true },
    })

    const isInstructorOrAdmin =
      user.role === "ADMIN" || (course && course.instructorId === user.id)

    if (!enrollment && !isInstructorOrAdmin) {
      return { success: false, error: "You are not enrolled in this course" }
    }

    // Combine description and content for transcript source
    const textToSummarize = [
      lesson.title ? `Title: ${lesson.title}` : "",
      lesson.description ? `Description: ${lesson.description}` : "",
      lesson.content ? `Transcript/Content: ${lesson.content}` : "",
    ].filter(Boolean).join("\n\n")

    if (!textToSummarize.trim()) {
      return { success: false, error: "No transcript or description text available for this lesson." }
    }

    const systemPrompt = "Rangkum transkrip kelas video berikut menjadi 3 poin ringkas Bullet Points yang menggunakan bahasa yang interaktif dan mudah dipahami."

    const apiKey = process.env.GEMINI_API_KEY

    if (!apiKey) {
      // Simulated mock fallback for local testing
      await new Promise((resolve) => setTimeout(resolve, 1500))
      return {
        success: true,
        summary: `* **Konsep Utama**: Pelajaran "${lesson.title}" ini memberikan wawasan mendalam tentang topik yang sedang dipelajari agar kamu bisa memahaminya secara menyeluruh.\n* **Poin Penting**: Deskripsi materi (${lesson.description || "materi video"}) dikemas secara ringkas untuk mempermudah pemahaman konsep yang rumit.\n* **Langkah Praktis**: Jangan lupa untuk mempraktikkan langsung apa yang telah kamu tonton di video ini dan ikuti instruksi yang diberikan!`,
      }
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-3.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `${systemPrompt}\n\nTranskrip/Deskripsi:\n${textToSummarize}`,
                },
              ],
            },
          ],
        }),
      }
    )

    if (!response.ok) {
      const errText = await response.text()
      return { success: false, error: `Gemini API Error (${response.status}): ${errText}` }
    }

    const data = await response.json()
    const summary = data.candidates?.[0]?.content?.parts?.[0]?.text

    if (!summary) {
      return { success: false, error: "Gemini did not return any summary. Please check the content and try again." }
    }

    return { success: true, summary }
  } catch (error: any) {
    console.error("AI Summary generation failed:", error)
    return { success: false, error: error?.message || "Internal server error during summary generation." }
  }
}
