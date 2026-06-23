export interface Lesson {
  id: string;
  title: string;
  description?: string;
  duration: string; // "12:30"
  durationSeconds?: number;
  isPreview: boolean;
  completed: boolean;
  videoId?: string; // bunny_video_id
}

export interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
  totalDuration: string;
  sortOrder?: number;
}

export interface CourseFile {
  id: string;
  name: string;
  type: "pdf" | "zip" | "doc" | "mp4" | "other";
  size: string;
  url?: string;
  lessonId?: string;
  lessonTitle?: string;
}

export interface Review {
  id: string;
  author: string;
  avatar?: string;
  rating: number;
  date: string;
  body: string;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  sortOrder?: number;
}

export interface Instructor {
  id: string;
  name: string;
  title: string;
  avatar?: string;
  rating: number;
  students: number;
  courses: number;
  bio: string;
}

export interface Course {
  id: string;
  title: string;
  category: string;
  description: string;
  whatYoullLearn: string[];
  lessons: number;
  duration: string;
  rating: number;
  reviewCount: number;
  price: string;
  previewVideoUrl?: string;
  thumbnailUrl?: string;
  instructor: Instructor;
  modules: Module[];
  files: CourseFile[];
  reviews: Review[];
  faqs: FAQ[];
}
