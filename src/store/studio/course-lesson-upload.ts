import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CourseLessonUploadStatus =
  | "uploading"
  | "processing"
  | "ready"
  | "error";

export interface CourseLessonUploadTask {
  lessonId: string;
  courseId: string;
  /** lesson_video_resources row id — minted server-side before upload */
  resourceId?: string;
  /** Bunny video guid — known before the first byte moves */
  bunnyVideoId?: string;
  fileName: string;
  fileSize: number;
  progress: number;
  status: CourseLessonUploadStatus;
  speed: number; // bytes per second
  errorMessage?: string;
}

interface CourseLessonUploadExtras {
  resourceId?: string;
  bunnyVideoId?: string;
}

interface CourseLessonUploadState {
  tasks: Record<string, CourseLessonUploadTask>;
  startTask: (
    lessonId: string,
    courseId: string,
    fileName: string,
    fileSize: number,
    extras?: CourseLessonUploadExtras
  ) => void;
  setProgress: (lessonId: string, progress: number, speed: number) => void;
  setBunnyVideoId: (lessonId: string, bunnyVideoId: string) => void;
  setStatus: (lessonId: string, status: CourseLessonUploadStatus) => void;
  setError: (lessonId: string, message: string) => void;
  removeTask: (lessonId: string) => void;
}

export const useCourseLessonUploadStore = create<CourseLessonUploadState>()(
  persist(
    (set) => ({
      tasks: {},

      startTask: (lessonId, courseId, fileName, fileSize, extras) => {
        console.log("[upload-store] startTask", {
          lessonId,
          courseId,
          fileName,
          fileSize,
          ...extras,
        });
        set((state) => ({
          tasks: {
            ...state.tasks,
            [lessonId]: {
              lessonId,
              courseId,
              fileName,
              fileSize,
              progress: 0,
              status: "uploading",
              speed: 0,
              resourceId: extras?.resourceId,
              bunnyVideoId: extras?.bunnyVideoId,
            },
          },
        }));
      },

      setProgress: (lessonId, progress, speed) => {
        set((state) => {
          const task = state.tasks[lessonId];
          if (!task) return state;
          return {
            tasks: {
              ...state.tasks,
              [lessonId]: { ...task, progress, speed },
            },
          };
        });
      },

      setBunnyVideoId: (lessonId, bunnyVideoId) => {
        set((state) => {
          const task = state.tasks[lessonId];
          if (!task) return state;
          return {
            tasks: {
              ...state.tasks,
              [lessonId]: { ...task, bunnyVideoId },
            },
          };
        });
      },

      setStatus: (lessonId, status) => {
        set((state) => {
          const task = state.tasks[lessonId];
          if (!task) return state;
          return {
            tasks: {
              ...state.tasks,
              [lessonId]: { ...task, status },
            },
          };
        });
      },

      setError: (lessonId, message) =>
        set((state) => {
          const task = state.tasks[lessonId];
          if (!task) return state;
          return {
            tasks: {
              ...state.tasks,
              [lessonId]: {
                ...task,
                status: "error",
                errorMessage: message,
              },
            },
          };
        }),

      removeTask: (lessonId) =>
        set((state) => {
          const { [lessonId]: _, ...rest } = state.tasks;
          return { tasks: rest };
        }),
    }),
    {
      name: "course-lesson-upload-tasks",
      partialize: (state) => {
        // Only persist metadata — file data and tus instances are lost on refresh
        const persisted: Record<string, CourseLessonUploadTask> = {};
        for (const [id, task] of Object.entries(state.tasks)) {
          persisted[id] = {
            ...task,
            // Reset byte-transfer progress on persist — resume is handled by tus
            progress: task.status === "uploading" ? 0 : task.progress,
            speed: task.status === "uploading" ? 0 : task.speed,
          };
        }
        return { tasks: persisted };
      },
    }
  )
);
