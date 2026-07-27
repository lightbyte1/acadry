# Fix Plan: 4 Bugs

## Bug 1 — report-tamper env var + HTTP method mismatch

**File:** `src/app/api/courses/[courseId]/lessons/[lessonId]/report-tamper/route.ts`

Two changes on this file:
1. **Line 5:** Change `export async function GET` → `export async function POST` (client sends POST)
2. **Lines 11-12:** Rename env vars from `NEXT_PUBLIC_SUPABASE_URL` → `NEXT_PUBLIC_SAAS_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` → `NEXT_PUBLIC_SAAS_SUPABASE_ANON_KEY`

---

## Bug 4 — Hardcoded avatar

**File:** `src/components/academy/courses/CourseInstructor.tsx`

**Line 23:** Replace `src="https://api.dicebear.com/10.x/lorelei/svg?size=48&seed=ad984lbs"` with `src={instructor.avatar}`

---

## Bug 5 — Remove console.log calls (4 locations)

**File:** `src/app/api/courses/[courseId]/lessons/[lessonId]/play-token/route.ts`
- **Line 17:** Remove `console.log("COURSE ID: ", courseId, "LESSON ID: ", lessonId);`
- **Line 52:** Remove `console.log(lesson.bunny_video_id, manifestUrl);`
- **Line 62:** Remove `console.log(playbackUrl);`

**File:** `src/components/studio/layouts/StudioLayout.tsx`
- **Line 17:** Remove `console.log(routeType);`

---

## Bug 7 — toast.error render side-effect

**File:** `src/components/studio/platforms/creation/PlatformSubjectStep.tsx`

1. Add `import { useEffect } from "react";` (after line 1, before existing imports)
2. Inside the component, after the existing destructuring (after line 43), add:
   ```tsx
   useEffect(() => {
     if (errors.root?.message) {
       toast.error(errors.root.message);
     }
   }, [errors.root?.message]);
   ```
3. **Line 95:** Remove `{errors.root?.message && toast.error(errors.root.message)}` from JSX
