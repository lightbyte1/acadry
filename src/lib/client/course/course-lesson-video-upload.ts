import * as tus from "tus-js-client";

const TUS_ENDPOINT = "https://video.bunnycdn.com/tusupload";
const CHUNK_SIZE = 16 * 1024 * 1024;

export type CourseLessonVideoUploadStatus =
  | "uploading"
  | "processing"
  | "ready"
  | "error";

export interface CourseLessonTusCredentials {
  libraryId: string;
  authorizationSignature: string;
  authorizationExpire: number;
}

export interface CourseLessonVideoUploadOptions {
  file: File;
  bunnyVideoId: string;
  credentials: CourseLessonTusCredentials;
  onProgress?: (bytesUploaded: number, bytesTotal: number) => void;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

interface CourseLessonVideoUploadResult {
  tusUpload: tus.Upload;
  abort: () => void;
}

export function startCourseLessonVideoUpload({
  file,
  bunnyVideoId,
  credentials,
  onProgress,
  onSuccess,
  onError,
}: CourseLessonVideoUploadOptions): CourseLessonVideoUploadResult {
  const upload = new tus.Upload(file, {
    endpoint: TUS_ENDPOINT,
    retryDelays: [0, 3000, 5000, 10000, 30000, 60000],
    chunkSize: CHUNK_SIZE,
    uploadSize: file.size,
    headers: {
      AuthorizationSignature: credentials.authorizationSignature,
      AuthorizationExpire: String(credentials.authorizationExpire),
      LibraryId: credentials.libraryId,
      VideoId: bunnyVideoId,
    },
    metadata: {
      filetype: file.type || "video/mp4",
      title: file.name,
    },
    onProgress: (bytesUploaded, bytesTotal) => {
      onProgress?.(bytesUploaded, bytesTotal);
    },
    onSuccess: () => {
      console.log("[tus] upload complete:", bunnyVideoId);
      onSuccess?.();
    },
    onError: (error) => {
      console.error("[tus] upload error:", error);
      onError?.(error instanceof Error ? error : new Error(String(error)));
    },
  });

  return {
    tusUpload: upload,
    abort: () => upload.abort(),
  };
}
