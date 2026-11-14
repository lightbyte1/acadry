# Studio lesson editor — recon

Read-only factual notes for the Studio course-content lesson editor. No design proposals.

## 1. Route and layout chain

- The content route is `src/app/[locale]/(studio)/(dashboard)/dashboard/platforms/[tenantSlug]/courses/[courseSlug]/(course-modules)/content/page.tsx`.
- It is a client page. It reads the current course, the selected lesson from the URL, the content tree, and the create-module mutation (`content/page.tsx:13-17`).
- When `?lesson=` is present it renders `LessonEditor` with `key={selectedLessonId}`, `courseId`, `lessonId`, `onBack=selectCourse`, and `onDeleted=selectCourse` (`content/page.tsx:19-28`).
- Without a selected lesson it renders one of two empty states: “No content yet” with an Add module action, or “Select a lesson” (`content/page.tsx:31-51`).
- The route is under the `(course-modules)` route group, not the sibling `(course)` group.
- `courses/[courseSlug]/layout.tsx` resolves the course with `getCourseBySlug`, returns a “Course Not Found” div when absent, and wraps children in `StudioCourseProvider` (`courses/[courseSlug]/layout.tsx:15-21`).
- `(course-modules)/layout.tsx` builds the sidebar config: `BrandHeader`, `CourseHeader backHref={platformBase}`, `StudioCourseContentSidebarTree`, and `--sidebar-width: 20rem` (`(course-modules)/layout.tsx:18-32`).
- `(course)/layout.tsx` defines a different sidebar with Overview/Content/Pricing/Settings nav groups (`(course)/layout.tsx:25-57`). That layout is not applied to the content route because the content page lives under `(course-modules)`.
- `DashboardZoneLayout` renders `SidebarProvider`, `DashboardSidebar`, and `StudioShell` (`src/components/studio/layouts/DashboardZoneLayout.tsx:14-20`).
- `DashboardSidebar` is a left, LTR, icon-collapsible sidebar with header/content/footer/rail (`src/components/studio/sidebars/DashboardSidebar.tsx:16-31`).
- `StudioShell` is `h-svh`, uses `bg-sidebar` on the outer main, and puts the page in an inner `bg-background` panel with `md:rounded-l-[1rem] md:shadow-sm` (`src/components/studio/layouts/StudioShell.tsx:6-8`). The page content gets `px-4 sm:px-6 lg:px-8` and `py-4 sm:py-6` (`StudioShell.tsx:10-11`).
- `StudioHeader` is a 48px bar containing the sidebar trigger, the single breadcrumb, notifications, and the profile menu (`src/components/studio/layouts/StudioHeader.tsx:84-165`).
- No video-rail component exists under `src`; a search for `LessonVideoRail` / `VideoRail` returned no matches. `SidebarRail` is the only rail component (`DashboardSidebar.tsx:30`, `AcademySidebar.tsx:151`), and the video-status comment still mentions a rail (`useCourseLessonVideoStatus.ts:33`).

## 2. Main content column and states

- `LessonEditor` is a full-height flex column (`LessonEditor.tsx:296`).
- The top save cluster is `h-12`, right-aligned, bordered at the bottom, and padded `px-6` (`LessonEditor.tsx:298`).
- The body is a column that becomes a row at `lg`: `flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden` (`LessonEditor.tsx:330`).
- The main canvas is `flex-1 overflow-auto` with an inner `max-w-3xl` column using `gap-8 px-6 pt-10 pb-24` (`LessonEditor.tsx:332-333`).
- The right aside is `w-full shrink-0 overflow-y-auto border-t lg:w-[280px] lg:border-t-0 lg:border-l` (`LessonEditor.tsx:374`).
- The title is a borderless input with a bottom border on hover/focus; Enter moves focus to the first video button or the notes editor (`LessonEditor.tsx:335-349`, `LessonEditor.tsx:220-235`).
- The video zone renders only when `data.lesson_type === "video"` (`LessonEditor.tsx:352-360`).
- Notes render through `LessonEditorNotes` with `markdown={local.description}` and `onChange` writing back to local state (`LessonEditor.tsx:363-366`).
- Resources render below notes and are explicitly commented as placeholder/local-state only (`LessonEditor.tsx:368-369`).
- The aside contains `LessonEditorInspector`; it receives the server `lesson`, local publish/preview values, local type changes, delete callback, and deleting state (`LessonEditor.tsx:375-387`).
- Loading state mirrors the editor with skeletons for the save row, canvas, and aside (`LessonEditor.tsx:246-270`).
- Error state shows “Couldn’t load this lesson.”, a “Back to content” button, and “Try again” (`LessonEditor.tsx:274-292`).
- The inspector groups controls into Lesson type, Publishing, Details, and Danger zone (`LessonEditorInspector.tsx:79-153`).
- Lesson type is a shadcn `Select` with video/article/quiz/assignment (`LessonEditorInspector.tsx:28-33`, `LessonEditorInspector.tsx:81-93`).
- Publishing has “Published” and “Free preview” switches (`LessonEditorInspector.tsx:99-121`).
- Details shows duration only when `duration_seconds` is positive (`LessonEditorInspector.tsx:127-140`).
- Danger zone opens a delete confirmation dialog and calls `deleteLesson` (`LessonEditorInspector.tsx:143-153`, `LessonEditorInspector.tsx:156-184`).
- The aside has no resources; resources are in the main canvas (`LessonEditor.tsx:368-369`).

## 3. Save flow

- Server data is copied into local state on load, and the same object is stored as the dirty snapshot (`LessonEditor.tsx:71-78`).
- `isDirty` compares title, description, preview, published, and lesson type against the snapshot (`LessonEditor.tsx:80-90`).
- There is no autosave and no debounce. `save()` is invoked only by the Save button or Cmd/Ctrl+S (`LessonEditor.tsx:96-130`, `LessonEditor.tsx:183-193`, `LessonEditor.tsx:319-326`).
- An unused `AutosaveIndicator` component exists but has no importer in `src` (`src/components/studio/courses/content-management/AutosaveIndicator.tsx:7`).
- `save()` builds a patch containing only changed fields (`LessonEditor.tsx:99-117`).
- Title is trimmed on save; an empty title becomes “Untitled lesson” (`LessonEditor.tsx:107-108`, `LessonEditor.tsx:122-126`).
- Title is also trimmed on blur (`LessonEditor.tsx:342-345`).
- Description is saved as the local Markdown string, not HTML (`LessonEditor.tsx:109-110`; storage contract at `src/lib/course-content/lessonNotesMarkdown.ts:1-7`).
- The mutation calls `updateLesson(lessonId, patch)` directly through the Supabase client; there is no server action (`src/hooks/queries/studio/courses/course-content.ts:150-154`, `src/lib/client/course/course-content.client.ts:194-201`).
- On success, the hook updates the content-tree cache and the single-lesson cache by merging the patch (`course-content.ts:155-170`).
- The save cluster shows “Couldn't save”, “Saving…”, “Unsaved changes”, or “All changes saved” (`LessonEditor.tsx:237-243`).
- Discard restores the snapshot and clears the error (`LessonEditor.tsx:132-137`).
- Save is disabled when not dirty or while pending (`LessonEditor.tsx:319-323`); Discard appears only while dirty (`LessonEditor.tsx:309-318`).
- Leave guards:
  - `beforeunload` is registered while dirty and calls `preventDefault()` (`LessonEditor.tsx:150-158`).
  - A capture-phase document click handler confirms only for anchors whose `href` contains `lesson=` (`LessonEditor.tsx:160-181`).
  - `handleBack` confirms before calling `onBack` (`LessonEditor.tsx:208-218`).
  - Sidebar lesson rows are `Button`s, not anchors (`LessonRow.tsx:107-112`), and selection uses `router.replace(...?lesson=...)` (`useCourseContentSelection.tsx:11-15`), so the anchor-based guard does not catch sidebar lesson switches.
  - The page remounts the editor with `key={selectedLessonId}` (`content/page.tsx:22`), so switching lessons resets local state.
  - There is no `popstate`/browser-back guard in `LessonEditor`.
- New lessons: if the loaded title is exactly “Untitled lesson”, the editor focuses and selects the title (`LessonEditor.tsx:195-206`). This also applies to any existing lesson with that title, not only newly created ones.

## 4. Video states

### Client state and upload store

- The Zustand store status type is `uploading | processing | ready | error` (`src/store/studio/course-lesson-upload.ts:4-8`).
- A task stores lesson/course IDs, resource ID, Bunny video ID, file metadata, progress, status, speed, and error (`course-lesson-upload.ts:10-23`).
- `startTask` creates an `uploading` task with progress/speed zero (`course-lesson-upload.ts:51-75`).
- `setProgress`, `setStatus`, `setError`, and `removeTask` update or remove the task (`course-lesson-upload.ts:77-136`).
- The store is persisted under `course-lesson-upload-tasks`; only metadata is persisted, and progress/speed are reset to zero for `uploading` tasks (`course-lesson-upload.ts:138-153`).
- The tus client uses Bunny’s `https://video.bunnycdn.com/tusupload` endpoint and 16 MB chunks (`src/lib/client/course/course-lesson-video-upload.ts:3-4`).
- It sends Bunny credentials in headers and file type/title metadata (`course-lesson-video-upload.ts:40-54`).
- It exposes `tusUpload` and `abort` (`course-lesson-video-upload.ts:68-71`).
- On tus success, the dropzone sets progress to 1, sets the task status to `processing`, and unregisters the upload handle (`LessonEditorVideoDropzone.tsx:167-171`).
- The credentials API is `POST /api/courses/[courseId]/lessons/[lessonId]/video-upload-credentials` (`src/app/api/courses/[courseId]/lessons/[lessonId]/video-upload-credentials/route.ts:7-34`).
- The server helper authenticates, checks course staff, checks the lesson belongs to the course, creates a Bunny video, and creates or updates the `lesson_video_resources` row as `pending` before returning credentials (`src/lib/server/courses/courseLessonVideoUpload.server.ts:74-160`).
- TUS authorization expires after 24 hours (`courseLessonVideoUpload.server.ts:6`, `courseLessonVideoUpload.server.ts:162-165`).

### Realtime transcoding status

- The status hook types are `pending | processing | ready | failed` (`src/hooks/studio/courses/useCourseLessonVideoStatus.ts:5-9`).
- It queries `lesson_video_resources` for the lesson and subscribes to Realtime changes on that table (`useCourseLessonVideoStatus.ts:50-89`).
- The channel name is randomized per hook instance because multiple consumers can watch the same lesson (`useCourseLessonVideoStatus.ts:33-38`).
- The migration creates one active resource per lesson and one row per Bunny video ID (`supabase/migrations/20260822000000_lesson_video_resources_pipeline.sql:42-48`).
- The row is created as `pending` before bytes move; only the Bunny webhook may advance it past `pending` (`20260822000000_lesson_video_resources_pipeline.sql:3-6`, `20260822000000_lesson_video_resources_pipeline.sql:50-60`).
- The webhook maps Bunny status `<=2` to `processing`, `3` to `ready`, and `5` to `failed` (`src/app/api/webhooks/bunny/route.ts:50-55`).
- The webhook rank guard treats `ready` and `failed` as the same terminal rank and skips anything not higher (`bunny/route.ts:23-28`, `bunny/route.ts:170-175`).
- On `ready`, the webhook writes `thumbnail_path`, fetches duration, and mirrors duration onto `lessons.duration_seconds` (`bunny/route.ts:205-235`).
- On replacement upload, the old Bunny video ID is stored in `superseded_bunny_video_id` and deleted after the new video progresses (`courseLessonVideoUpload.server.ts:122-135`, `bunny/route.ts:187-203`).

### Dropzone UI mapping

`LessonEditorVideoDropzone` reads the Realtime resource and the local upload task (`LessonEditorVideoDropzone.tsx:77-85`).

- Loading: `isLoading` renders a `h-56` skeleton (`LessonEditorVideoDropzone.tsx:268-269`).
- Uploading: `task.status === "uploading"` renders filename, percent, progress bar, Pause/Resume, and Cancel (`LessonEditorVideoDropzone.tsx:270-328`).
- Paused: `isPaused` is local UI state; the task status remains `uploading`, and the UI shows “Paused — resume to continue uploading” (`LessonEditorVideoDropzone.tsx:89`, `LessonEditorVideoDropzone.tsx:287-326`).
- Processing: `resource.status === "processing"` or a local processing task before a terminal resource renders “Processing video…” (`LessonEditorVideoDropzone.tsx:240-246`, `LessonEditorVideoDropzone.tsx:329-340`).
- Failed: `resource.status === "failed"` renders the error panel with Try again (`LessonEditorVideoDropzone.tsx:341-359`).
- Ready: `resource.status === "ready" && thumbnailUrl` renders a thumbnail/play button; clicking swaps in `CourseLessonSecurePlayer` (`LessonEditorVideoDropzone.tsx:360-430`).
- Empty: otherwise renders the upload/drop button; a `pending` resource adds “An earlier upload didn’t finish — choose a file to restart” (`LessonEditorVideoDropzone.tsx:431-469`).
- Local validation/upload errors render below the section as `role="alert"` text (`LessonEditorVideoDropzone.tsx:472-476`).
- `thumbnailUrlFor` returns null when `NEXT_PUBLIC_BUNNY_CDN_HOSTNAME` is unset, so the ready branch cannot render and the UI falls through to the empty dropzone (`LessonEditorVideoDropzone.tsx:65-70`, `LessonEditorVideoDropzone.tsx:360`).
- The editor player receives only `courseId` and `lessonId`; it is not passed `bunnyVideoId`, captions, or a watermark label (`LessonEditorVideoDropzone.tsx:365-368`; player props at `src/components/shared/video/CourseLessonSecurePlayer.tsx:14-21`).
- Captions and thumbnail overrides are local-only placeholders (`LessonEditorVideoDropzone.tsx:93-98`, dialogs at `LessonEditorVideoDropzone.tsx:478-490`).
- Removing a video deletes the `lesson_video_resources` row directly from the client and removes the task; it does not delete the Bunny video (`LessonEditorVideoDropzone.tsx:223-236`).
- Cancel calls `unregisterCourseLessonVideoUpload` and `removeTask`, not `abortCourseLessonVideoUpload` (`LessonEditorVideoDropzone.tsx:307-313`, `CourseLessonUploadToaster.tsx:170-177`).
- There is no dedicated `task.status === "error"` branch in the dropzone; only `resource.status === "failed"` has a failure panel (`LessonEditorVideoDropzone.tsx:268-470`).

### Upload toast and recovery

- The toaster subscribes to the same Realtime hook and bridges `resource.ready`/`resource.failed` into the store (`CourseLessonUploadToaster.tsx:49-56`).
- The toast renders ready, error, processing, and uploading states (`CourseLessonUploadToaster.tsx:67-151`).
- The uploading progress bar animates width with `transition-[width] duration-300` (`CourseLessonUploadToaster.tsx:144-148`).
- On mount, the toaster reads persisted tasks from localStorage and, for `uploading` tasks, shows an “Upload interrupted” toast with a Resume action (`CourseLessonUploadToaster.tsx:281-331`).
- The Resume action asks the user to pick the same file, dispatches `course-lesson-upload-resume`, and removes the stale task (`CourseLessonUploadToaster.tsx:295-330`).
- The dropzone listens for that event and calls `handleFile` again (`LessonEditorVideoDropzone.tsx:206-221`), which requests new credentials and starts a new tus upload from the beginning (`LessonEditorVideoDropzone.tsx:125-186`). It is not a tus offset resume.

### Playback

- `CourseLessonSecurePlayer` fetches a signed manifest from `/api/courses/${courseId}/lessons/${lessonId}/play-token` (`CourseLessonSecurePlayer.tsx:67-75`).
- The play-token route requires authentication and `can_access_lesson_content`, then requires a `lesson_video_resources` row with status `ready` (`src/app/api/courses/[courseId]/lessons/[lessonId]/play-token/route.ts:25-50`, `play-token/route.ts:67-81`).
- It signs the Bunny manifest URL for 600 seconds (`play-token/route.ts:86-92`).
- The player uses hls.js when supported and refreshes the token before expiry (`CourseLessonSecurePlayer.tsx:87-116`).
- Caption tracks require `bunnyVideoId` and captions, and the source comments say Bunny CDN CORS for tracks is unverified (`CourseLessonSecurePlayer.tsx:23-27`, `CourseLessonSecurePlayer.tsx:64-65`, `CourseLessonSecurePlayer.tsx:166-175`).
- The watermark is a canvas overlay with a drifting redraw loop and tamper detection (`CourseLessonSecurePlayer.tsx:177-182`, `CourseLessonSecurePlayer.tsx:187-281`).
- The play-token route logs course/lesson IDs, auth errors, access results, and manifest URLs to the server console (`play-token/route.ts:18-34`, `play-token/route.ts:58-73`, `play-token/route.ts:84-93`).

## 5. Notes editor

### Storage format

- Lesson notes are stored as GFM Markdown in `lessons.description`; legacy TipTap HTML is sniffed and converted once with turndown, and every save writes Markdown (`src/lib/course-content/lessonNotesMarkdown.ts:1-7`).
- MarkdownIt is configured as CommonMark with `breaks` and `linkify`, then enables strikethrough, task lists, and math (`lessonNotesMarkdown.ts:31-37`).
- H1 is clamped to H2 in the Markdown renderer because the lesson title owns H1 (`lessonNotesMarkdown.ts:37-56`).
- Turndown uses ATX headings, `---` horizontal rules, `-` bullets, fenced code blocks, and `*` emphasis (`lessonNotesMarkdown.ts:61-70`).
- Turndown uses the GFM plugin, then custom math/image rules, double-tilde strikethrough, and `_..._` for underline (`lessonNotesMarkdown.ts:71-89`).
- Legacy HTML detection is a tag-prefix regex (`lessonNotesMarkdown.ts:93-99`).
- Markdown to TipTap HTML and TipTap HTML to Markdown are the two conversion directions (`lessonNotesMarkdown.ts:101-115`).
- `lessonNotesToMarkdown` passes Markdown through unchanged and converts only HTML-looking input (`lessonNotesMarkdown.ts:117-125`).
- `lessonNotesEditorHtml` returns empty for empty Markdown (`lessonNotesMarkdown.ts:127-130`).

### Editor and toolbar

- The editor is TipTap with `StarterKit`, `Placeholder`, `Link`, `Underline`, `TaskList`, `TaskItem`, and table extensions (`LessonEditorNotes.tsx:3-15`).
- StarterKit headings are limited to levels 2–4 (`LessonEditorNotes.tsx:71-73`).
- Links are configured with `openOnClick: false`, autolink, HTTP/HTTPS only, and `noopener noreferrer nofollow` (`LessonEditorNotes.tsx:77-85`).
- Tables are resizable: false (`LessonEditorNotes.tsx:89`).
- Math inline/block and the lesson image node are added to the extension list (`LessonEditorNotes.tsx:93-95`).
- TipTap updates are converted to Markdown immediately in `onUpdate`; there is no debounce (`LessonEditorNotes.tsx:128-170`).
- External Markdown changes re-seed the editor without emitting an update (`LessonEditorNotes.tsx:218-226`).
- The slash menu opens only when `/` is typed into an empty paragraph (`LessonEditorNotes.tsx:131-151`, `LessonEditorNotes.tsx:251-265`).
- The slash query is kept in sync and closes when `/` is removed or a space is typed (`LessonEditorNotes.tsx:152-167`).
- The “Markdown” toggle switches to a raw Markdown `Textarea` (`LessonEditorNotes.tsx:292-301`, `LessonEditorNotes.tsx:332-343`).
- Images can be pasted or dropped; both paths call `insertLessonImageUpload` (`LessonEditorNotes.tsx:105-126`).
- The hidden image input accepts the shared image accept list (`LessonEditorNotes.tsx:304-315`).
- The bubble menu appears only for a non-empty selection and is hidden for image node selections (`LessonEditorBubbleMenu.tsx:223-231`).
- Bubble controls: bold, italic, underline, strikethrough, inline code, link (`LessonEditorBubbleMenu.tsx:233-274`).
- Block select: paragraph, H2, H3, H4, quote, code (`LessonEditorBubbleMenu.tsx:278-294`).
- Table menu: add row above/below, add column left/right, delete row/column/table (`LessonEditorBubbleMenu.tsx:296-357`).
- Divider and quote buttons are also in the bubble menu (`LessonEditorBubbleMenu.tsx:360-373`).
- Image selection shows an alt-text editor with “Decorative” and “Done” (`LessonEditorBubbleMenu.tsx:87-155`, `LessonEditorBubbleMenu.tsx:210-220`).
- Link editing uses `window.prompt`, not a dialog (`LessonEditorBubbleMenu.tsx:174-185`; slash menu at `LessonEditorSlashMenu.tsx:143-164`).
- Slash items: H2/H3/H4, bullet list, numbered list, task list, quote, code block, 3×3 table, divider, image, equation, link (`LessonEditorSlashMenu.tsx:40-166`).
- The slash menu is a fixed `w-64` listbox with a command list (`LessonEditorSlashMenu.tsx:175-224`).

### Math and images

- Math syntax is `$…$` inline and `$$…$$` block (`src/lib/course-content/lessonNotesMath.ts:2`).
- KaTeX renders previews and node views; invalid LaTeX returns an error instead of throwing (`lessonNotesMath.ts:30-60`).
- The math popover has a LaTeX textarea, live preview, error message, character count, Remove, and commit on close (`LessonEditorMathPopover.tsx:77-180`).
- The LaTeX limit is 2,000 characters (`LessonEditorMathPopover.tsx:121`, `LessonEditorMathPopover.tsx:131`; limit at `lessonContentLimits.ts:88`).
- Cmd/Ctrl+Enter commits; Escape also commits (`LessonEditorMathPopover.tsx:133-142`).
- Empty LaTeX deletes the math node (`LessonEditorMathPopover.tsx:79-87`).
- Image and attachment uploads currently use `uploadLessonAssetPlaceholder`, which simulates progress and resolves to an in-memory object URL (`src/lib/course-content/lessonAssetUpload.ts:5-9`, `lessonAssetUpload.ts:287-322`).
- Resources keep items in local React state only and never persist them (`LessonEditorResources.tsx:194-233`).
- The resources section shows a count out of 10 and supports add, rename, retry, reorder, and remove (`LessonEditorResources.tsx:286-356`).

### Student-facing notes

- The academy lesson page renders the video player and `AcademyLessonNotes` (`src/app/[locale]/(academy)/t/[academySlug]/(dashboard)/dashboard/courses/[courseSlug]/lessons/[lessonId]/page.tsx:14-24`).
- `AcademyLessonNotes` reads the lesson through the studio query hook and normalizes the stored description to Markdown (`src/components/academy/courses/AcademyLessonNotes.tsx:9`, `AcademyLessonNotes.tsx:70-74`).
- It renders with `react-markdown`, `remark-gfm`, `remark-math`, and `rehype-katex` (`AcademyLessonNotes.tsx:88-90`).
- Raw HTML never executes; the component comment states this and there is no raw-HTML plugin (`AcademyLessonNotes.tsx:65-69`).
- H1 is rendered as H2; H2/H3/H4 get fixed student typography (`AcademyLessonNotes.tsx:92-103`).
- Links open in a new tab with `noopener noreferrer nofollow` (`AcademyLessonNotes.tsx:107-116`).
- Images are lazy-loaded and use width/height parsed from the `800x600` title convention (`AcademyLessonNotes.tsx:12-19`, `AcademyLessonNotes.tsx:48-57`).
- Blob image URLs render as a text placeholder for students because studio object URLs are dead by then (`AcademyLessonNotes.tsx:21-47`).

## 6. Breadcrumb and navigation

- There is a single breadcrumb store; it exists so nested pages can inject segments into the one breadcrumb rendered by `StudioHeader` (`src/store/studio/breadcrumbs.ts:31-35`).
- Registration is keyed and stores serialized segments; identical re-registration is a no-op (`breadcrumbs.ts:10-29`, `breadcrumbs.ts:41-54`).
- `useRegisterStudioBreadcrumbs` registers for the component lifetime and unregisters on cleanup (`breadcrumbs.ts:61-74`).
- `StudioHeader` always renders Dashboard, then optional org, then optional tenant, then page-owned segments (`StudioHeader.tsx:88-156`).
- Page-owned segments are rendered after the tenant crumb; the last segment is a page, earlier segments are links (`StudioHeader.tsx:145-156`, `StudioHeader.tsx:46-67`).
- Crumb labels are truncated at `max-w-[160px]` and get a tooltip with the full label (`StudioHeader.tsx:31-43`).
- `LessonEditor` registers three segments: “Content” with `href=pathname`, the course title with `href=pathname` minus `/content`, and the lesson title with no href (`LessonEditor.tsx:139-148`).
- Because “Content” uses the current pathname, it is a self-link on the content page (`LessonEditor.tsx:143`).
- The lesson crumb is live from the local title and falls back to “Untitled lesson” (`LessonEditor.tsx:140`).
- The sidebar `CourseHeader` renders a “Course” link with an `ArrowLeft`; its `href` is `backHref` (`src/components/studio/layouts/StudioCourseSidebarHeader.tsx:11-18`).
- `(course-modules)/layout.tsx` passes `platformBase` as that `backHref` (`(course-modules)/layout.tsx:19`, `(course-modules)/layout.tsx:25`), so “Course” goes to the platform root, not the course overview.
- The course overview itself is reachable from the breadcrumb course segment (`LessonEditor.tsx:144`).
- The `(course)` layout’s Overview/Content/Pricing/Settings nav (`(course)/layout.tsx:27-57`) is not present on the content route; the content route’s sidebar is the module tree plus `CourseHeader`.
- The only back button inside the editor main column is the error-state “Back to content” button (`LessonEditor.tsx:282-285`). The normal editor save cluster has no back button (`LessonEditor.tsx:296-327`).
- `onBack` is passed as `selectCourse` (`content/page.tsx:25`); `handleBack` confirms while dirty and then calls it (`LessonEditor.tsx:208-218`).
- `onDeleted` is also `selectCourse`; delete success navigates back to the course content URL without a lesson (`content/page.tsx:26`, `LessonEditor.tsx:383-385`).

## 7. Lesson creation defaults

- `createLesson` inserts `is_published: true` and `is_preview: true` (`src/lib/client/course/course-content.client.ts:174-184`).
- The DB defaults are `is_published boolean default false` and `is_preview boolean default false` (`supabase/migrations/20260727114739_remote_schema.sql:130`, `20260727114739_remote_schema.sql:132`).
- `lesson_type` is added with DB default `'video'` and a check constraint for video/article/quiz/assignment (`supabase/migrations/20260803000000_add_lesson_type.sql:3-8`).
- The UI creates new lessons with title “Untitled lesson”, the selected type, and the module’s current lesson count as sort order (`CourseContentTree.tsx:176-187`).
- On create success, the content-tree cache inserts the new lesson with `is_published: false` and `is_preview: false` (`src/hooks/queries/studio/courses/course-content.ts:121-146`).
- That optimistic cache value conflicts with the server insert’s `true`/`true` until a refetch replaces it (`course-content.client.ts:182-183`; `course-content.ts:136-137`).
- Enrolled-student lesson access is gated by `is_published = true` in the lessons RLS policy (`20260727114739_remote_schema.sql:1865`), so the server-side auto-publish is access-relevant.
- The inspector exposes “Published” and “Free preview” switches and saves them only when changed (`LessonEditorInspector.tsx:99-121`, `LessonEditor.tsx:111-113`).

## 8. Design system facts

### Tailwind, spacing, radius

- Tailwind is v4 CSS-first: `globals.css` imports `tailwindcss`, `tw-animate-css`, and `shadcn/tailwind.css` (`src/styles/globals.css:1-3`).
- `components.json` has an empty Tailwind `config` path and points to `src/styles/globals.css` (`components.json:6-10`); no `tailwind.config.*` file was found.
- No custom `--spacing-*` tokens were found in `globals.css`; spacing uses Tailwind’s default scale (`globals.css:1-3`, `components.json:6-10`).
- The base radius is `--radius: 0.675rem` (`globals.css:130-131`).
- The radius scale is derived in `@theme inline`: sm = radius − 8px, md = radius − 2px, lg = radius, xl = radius + 4px, 2xl = radius × 1.8, 3xl = radius × 2.2, 4xl = radius × 2.6 (`globals.css:49-56`).
- `--font-heading` is mapped to `--font-sans` (`globals.css:53`).

### Fonts

- The body applies `GeistSans.className` and `antialiased` (`src/app/[locale]/layout.tsx:4`, `src/app/[locale]/layout.tsx:40-42`).
- `--font-sans` is defined as `var(--font-sans)` (self-reference) and `--font-mono` as `var(--font-geist-mono)` (`globals.css:10-11`).
- Only `GeistSans` is imported in `src`; no `GeistMono` import was found. The `--font-geist-mono` variable is therefore not established by the app layout.
- The layout applies `GeistSans.className`, not a `.variable` class (`src/app/[locale]/layout.tsx:4`, `src/app/[locale]/layout.tsx:41`).
- Noto Kufi Arabic is commented out (`src/app/[locale]/layout.tsx:15-18`).

### CSS variable tokens

- `@theme inline` maps the semantic color tokens to Tailwind utilities (`globals.css:7-48`).
- Light root tokens include:
  - `--card`, `--popover`, `--popover-foreground` (`globals.css:132-134`)
  - `--primary`, `--primary-foreground` (`globals.css:135-136`)
  - `--secondary`, `--secondary-foreground` (`globals.css:137-138`)
  - `--muted`, `--muted-foreground` (`globals.css:139-140`)
  - `--accent`, `--accent-foreground` (`globals.css:141-142`)
  - `--success` (`globals.css:143`), `--suspended` (`globals.css:144`)
  - `--destructive` plus `--destructive-foreground` and six destructive scale tokens (`globals.css:145-152`)
  - `--border`, `--input`, `--ring` (`globals.css:153-155`)
  - `--chart-1` through `--chart-5` (`globals.css:156-160`)
  - `--sidebar`, `--sidebar-foreground`, `--sidebar-primary`, `--sidebar-primary-foreground`, `--sidebar-accent`, `--sidebar-accent-foreground`, `--sidebar-border`, `--sidebar-ring` (`globals.css:161-168`)
  - `--color-1`, `--color-2`, `--color-3` as hex values (`globals.css:169-171`)
  - `--background`, `--foreground`, `--card-foreground` (`globals.css:172-174`)
- Dark overrides are at `globals.css:177-219`; `--color-1/2/3` stay the same hex values (`globals.css:216-218`).
- Raw `rgba()` scrollbar and `.glow` styles exist in `globals.css` (`globals.css:246-301`).
- The `.lesson-notes-editor` styles use `var(--border)`, `var(--muted)`, `var(--muted-foreground)`, `var(--primary)`, `var(--accent)`, and `var(--font-geist-mono)` (`globals.css:417-640`).

### shadcn setup and installed UI files

- `components.json` uses style `radix-luma`, RSC and TSX, neutral base color, CSS variables, Lucide icons, and RTL (`components.json:3-14`).
- Files present under `src/components/ui/`: accordion, action-button, alert-dialog, avatar, badge, breadcrumb, button, card, chart, checkbox, collapsible, command, dialog, drawer, dropdown-menu, input-group, input-otp, input, item, label, loading-swap, nav-main, pagination, popover, progress, resizable, select, separator, sheet, sidebar, skeleton, slider, sonner, spinner, switch, table, tabs, textarea, toggle, tooltip.
- The editor directly uses `Button`, `Skeleton`, `Textarea`, `Toggle`, `Select`, `Switch`, `Label`, `Separator`, `Dialog`, `DropdownMenu`, `Popover`, `Progress`, `Command`, `Tooltip`, and `AlertDialog` (`LessonEditor.tsx:10-11`, `LessonEditorNotes.tsx:18-19`, `LessonEditorBubbleMenu.tsx:19-38`, `LessonEditorInspector.tsx:6-24`, `LessonEditorSlashMenu.tsx:20-27`, `LessonEditorResources.tsx:358-385`).

## 9. Surprising or risky findings

- **Sidebar lesson switches bypass the unsaved-changes guard.** The guard only intercepts anchors with `lesson=` (`LessonEditor.tsx:166-169`), but lesson rows are buttons (`LessonRow.tsx:107-112`) and selection uses `router.replace` (`useCourseContentSelection.tsx:11-15`). The page also remounts the editor per lesson (`content/page.tsx:22`), so local edits can be lost without the confirmation dialog.
- **Browser back is not guarded.** Only `beforeunload` and capture-phase anchor clicks are handled (`LessonEditor.tsx:150-181`); no `popstate` listener exists. The `beforeunload` handler only calls `preventDefault()` and does not set `returnValue` (`LessonEditor.tsx:153-155`).
- **New lessons are auto-published and auto-free-preview server-side.** The insert sets both true (`course-content.client.ts:182-183`) while the DB defaults are false (`20260727114739_remote_schema.sql:130`, `:132`). The optimistic cache also writes false/false (`course-content.ts:136-137`), so the sidebar can disagree with the DB until refetch.
- **The lesson-type Select is controlled by stale server data.** `value={lesson.lesson_type}` (`LessonEditorInspector.tsx:82`) does not use the local `lessonType`; `onTypeChange` only updates local state (`LessonEditor.tsx:381`). The visible selection therefore stays on the saved type until save/refetch.
- **A ready video can render as an empty upload prompt.** `thumbnailUrlFor` returns null without `NEXT_PUBLIC_BUNNY_CDN_HOSTNAME` (`LessonEditorVideoDropzone.tsx:65-70`), and the ready branch requires `thumbnailUrl` (`LessonEditorVideoDropzone.tsx:360`); otherwise the empty branch renders (`LessonEditorVideoDropzone.tsx:431-469`).
- **The editor player has no captions, Bunny ID, or watermark.** The dropzone passes only `courseId` and `lessonId` (`LessonEditorVideoDropzone.tsx:365-368`), while the player needs `bunnyVideoId` and captions for tracks (`CourseLessonSecurePlayer.tsx:64-65`, `:166-175`) and a watermark label for the overlay (`:177-182`).
- **Captions and thumbnail edits are local-only.** The state is explicitly placeholder (`LessonEditorVideoDropzone.tsx:93-98`), and the dialogs are wired only to local state (`:478-490`).
- **Cancel does not abort the tus upload.** Cancel unregisters and removes the task (`LessonEditorVideoDropzone.tsx:307-313`); `abortCourseLessonVideoUpload` exists but is never called (`CourseLessonUploadToaster.tsx:174-177`). No abort call is made in this path, so the tus handle is dropped without being aborted.
- **“Resume” after refresh restarts the upload.** The recovery toast asks for the same file and dispatches an event (`CourseLessonUploadToaster.tsx:295-330`); the dropzone then requests new credentials and starts a new tus upload (`LessonEditorVideoDropzone.tsx:125-186`). It does not resume from the previous tus offset.
- **Upload-task errors have no dedicated dropzone state.** The dropzone only has a `resource.status === "failed"` panel (`LessonEditorVideoDropzone.tsx:341-359`); a `task.status === "error"` falls through to the empty/pending UI plus the small `localError` line (`:472-476`). The toast is the only prominent failure surface (`CourseLessonUploadToaster.tsx:265-277`).
- **Removing a video deletes only the DB row.** `handleRemove` deletes `lesson_video_resources` from the client and removes the local task (`LessonEditorVideoDropzone.tsx:223-236`); there is no Bunny delete call in that path.
- **Terminal webhook states are sticky.** `ready` and `failed` both rank 2 (`bunny/route.ts:23-28`), so whichever arrives first prevents the other from being applied (`:170-175`).
- **Play-token logging is verbose.** The route logs course/lesson IDs, auth errors, access results, and signed manifest URLs (`play-token/route.ts:18-34`, `:58-73`, `:84-93`).
- **Notes underline is not preserved as underline.** Turndown writes `_..._` (`lessonNotesMarkdown.ts:84-87`), which GFM parses as emphasis; the student renderer uses `remark-gfm` and has no underline extension (`AcademyLessonNotes.tsx:88-90`).
- **Images and attachments are not durable.** Note images and resources use `uploadLessonAssetPlaceholder`, which returns an object URL (`lessonAssetUpload.ts:5-9`, `:287-322`); resources are local state only (`LessonEditorResources.tsx:194-233`); student notes explicitly degrade blob images to a text placeholder (`AcademyLessonNotes.tsx:21-47`).
- **Resources disappear on lesson switch.** `LessonEditorResources` owns its items in local state (`LessonEditorResources.tsx:195`) and the editor remounts per lesson (`content/page.tsx:22`).
- **The `AutosaveIndicator` is dead code.** It exists (`AutosaveIndicator.tsx:7`) but has no importer in `src`; the editor is manual-save only (`LessonEditor.tsx:96-130`).
- **The “Course” back link goes to the platform root.** The label is “Course” (`StudioCourseSidebarHeader.tsx:12-18`) but `backHref` is `platformBase` (`(course-modules)/layout.tsx:19`, `:25`).
- **The Content breadcrumb is a self-link.** It uses the current pathname (`LessonEditor.tsx:143`).
- **The content route has no course nav groups.** Overview/Content/Pricing/Settings are defined only in the sibling `(course)` layout (`(course)/layout.tsx:27-57`), while the content route uses `(course-modules)` (`(course-modules)/layout.tsx:21-32`).
- **Two independent `LessonRow` implementations exist.** Studio has `LessonRow` (`LessonRow.tsx:76`); academy has a local `LessonRow` (`src/components/academy/courses/CourseModules.tsx:153`). They are not shared.
- **Two course layouts both construct a sidebar and use `CourseHeader`.** `(course)/layout.tsx:25-57` and `(course-modules)/layout.tsx:21-32` are separate route-group layouts.
- **The video-status hook comment references a rail that is not present.** It says “multiple consumers (rail + toast)” (`useCourseLessonVideoStatus.ts:33`), but no rail component exists.
- **Hardcoded colors appear in the video UI.** The dropzone uses `bg-black/40` / `bg-black/50` (`LessonEditorVideoDropzone.tsx:383`); the player uses `bg-black` (`CourseLessonSecurePlayer.tsx:163`) and `rgba(255,255,255,0.35)` / `rgba(0,0,0,0.4)` for the watermark (`:223-224`).
- **Arbitrary values and non-token spacing/radius appear on the page.** Examples: `lg:w-[280px]` (`LessonEditor.tsx:260`, `:374`), `w-[110px]` (`LessonEditorBubbleMenu.tsx:281`), `max-w-[160px]` (`StudioHeader.tsx:31`), `mask-[linear-gradient(...)]` (`LessonRow.tsx:49`), `md:rounded-l-[1rem]` (`StudioShell.tsx:7`), `min-h-[240px]` (`LessonEditorNotes.tsx:103`, `:342`), `min-h-[72px]` (`LessonEditorMathPopover.tsx:144`).
- **Shadows are used in several editor surfaces.** Bubble menu `shadow-md` (`LessonEditorBubbleMenu.tsx:106`, `:231`), slash menu `shadow-md` (`LessonEditorSlashMenu.tsx:185`), resources drag `shadow-md` (`LessonEditorResources.tsx:97`), drag overlays `shadow-lg` (`CourseContentTree.tsx:383`, `:396`), and the shell `md:shadow-sm` (`StudioShell.tsx:7`).
- **Some motion uses non-150ms or layout-animating properties.** The upload toast animates width with `transition-[width] duration-300` (`CourseLessonUploadToaster.tsx:146`); the module tree uses `transition-all` and grid-row animation (`ModuleRow.tsx:287-291`); the tree opacity transition is `duration-200` (`CourseContentTree.tsx:337-339`).
- **Inspector labels are uppercase.** The shared `Section` label uses `text-xs font-medium tracking-wide uppercase` (`LessonEditorInspector.tsx:56`).
- **The course back-link icon is 12px.** `ArrowLeft` uses `size-3` (`StudioCourseSidebarHeader.tsx:16`).
- **The mono font token references a font not imported by the app layout.** `--font-mono` points to `--font-geist-mono` (`globals.css:11`), but only `GeistSans` is imported in the app layout (`src/app/[locale]/layout.tsx:4`, `:41`).
- **The academy notes view depends on a studio hook.** `AcademyLessonNotes` imports `useLessonDetail` from `@/hooks/queries/studio/courses/course-content` (`AcademyLessonNotes.tsx:9`).
- **The academy notes image fallback is explicit.** Blob URLs become a text placeholder because studio object URLs do not survive to the student page (`AcademyLessonNotes.tsx:21-47`).
- **The editor title autofocus is title-based, not creation-based.** Any lesson whose title is exactly “Untitled lesson” gets focus and selection on load (`LessonEditor.tsx:195-206`).
- **The resource count limit is client-side only.** The comment says server-enforced limits come later (`src/lib/course-content/lessonContentLimits.ts:1-6`), and the resources section enforces the count locally (`LessonEditorResources.tsx:286-300`).
