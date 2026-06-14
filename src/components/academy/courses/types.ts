export interface Lesson {
  id: string;
  title: string;
  duration: string; // "12:30"
  isPreview: boolean;
  completed: boolean;
}

export interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface CourseFile {
  id: string;
  name: string;
  type: "pdf" | "zip" | "doc" | "mp4" | "other";
  size: string; // "2.4 MB"
  lessonId?: string; // if undefined = course-level file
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
}

export interface Instructor {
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
  duration: string; // "4h 30min"
  rating: number;
  reviewCount: number;
  price: string;
  previewVideoUrl?: string;
  instructor: Instructor;
  modules: Module[];
  files: CourseFile[];
  reviews: Review[];
  faqs: FAQ[];
}
