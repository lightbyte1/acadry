"use client";

import AnimatedErrorMessage from "@/components/shared/AnimatedErrorMessage";
import {
  FormContextProvider,
  useFormContext,
} from "@/components/shared/auth/FormContext";
import Heading from "@/components/shared/Heading";
import CenterlizedPage from "@/components/shared/layouts/CenterlizedPage";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";

import { Textarea } from "@/components/ui/textarea";
import { useDashboard } from "@/contexts/dashboard/DashboardContext";
import { useTenant } from "@/contexts/dashboard/TenantContext";
import { cn } from "@/lib/utils";
import { createClient } from "@/supabase/client";
import { ImageUp, Trash2, Upload } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { useForm } from "react-hook-form";

// ─── Types ─────────────────────────────────────────────────────────────────

interface CourseDetailsFormData {
  title: string;
  description: string;
  category: string;
  price: number;
  instructor_id: string;
  thumbnail_url: string;
  level: string;
  price_currency: string;
  tenant_id: string;
}

// ─── Thumbnail Uploader ────────────────────────────────────────────────────

interface ThumbnailUploaderProps {
  value?: string;
  onChange: (value: string) => void;
}

function ThumbnailUploader({ value, onChange }: ThumbnailUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(value ?? null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        setPreview(result);
        onChange(result);
      };
      reader.readAsDataURL(file);
    },
    [onChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleClick = () => fileInputRef.current?.click();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreview(null);
    onChange("");
  };

  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-medium">Course Thumbnail</span>
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={handleClick}
        className={cn(
          "relative flex aspect-video cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed transition-colors",
          isDragging
            ? "border-primary bg-primary/5"
            : "border-border hover:border-muted-foreground/50 hover:bg-muted/20"
        )}
      >
        {preview ? (
          <>
            <img
              src={preview}
              alt="Thumbnail preview"
              className="absolute inset-0 h-full w-full rounded-3xl object-cover"
            />
            <div className="absolute inset-0 rounded-3xl bg-black/40" />
            <div className="relative z-10 flex flex-col items-center gap-2 text-white">
              <ImageUp className="size-8" />
              <span className="text-sm font-medium">Click to change</span>
            </div>
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2 z-20 size-8 rounded-full"
              onClick={handleRemove}
            >
              <Trash2 className="size-4" />
            </Button>
          </>
        ) : (
          <>
            <div className="bg-muted flex size-14 items-center justify-center rounded-2xl">
              <Upload className="text-muted-foreground size-6" />
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-sm font-medium">Upload Thumbnail</span>
              <span className="text-muted-foreground text-xs">
                PNG, JPG up to 5MB
              </span>
            </div>
          </>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        className="hidden"
      />
    </div>
  );
}

// ─── Form Component ────────────────────────────────────────────────────────

const CATEGORIES = [
  "Development",
  "Business",
  "Design",
  "Marketing",
  "IT & Software",
  "Photography",
  "Music",
  "Health & Fitness",
];

const LEVELS = ["Beginner", "Intermediate", "Advanced", "All Levels"];

const CURRENCIES = [
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "EGP", symbol: "LE" },
  { code: "SAR", symbol: "﷼" },
  { code: "AED", symbol: "د.إ" },
  { code: "QAR", symbol: "﷼" },
  { code: "KWD", symbol: "د.ك" },
  { code: "JPY", symbol: "¥" },
  { code: "CNY", symbol: "¥" },
  { code: "INR", symbol: "₹" },
  { code: "BRL", symbol: "R$" },
  { code: "CAD", symbol: "CA$" },
  { code: "AUD", symbol: "A$" },
  { code: "CHF", symbol: "CHF" },
  { code: "TRY", symbol: "₺" },
];

function generateCourseSlug(title: string): string {
  const slug = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const randomId = Math.random().toString(36).substring(2, 8);
  return `${slug}-${randomId}`;
}

function CourseBasicInfoForm() {
  const { profile } = useDashboard();
  const { tenant } = useTenant();
  const router = useRouter();
  const params = useParams();
  const locale = params.locale as string;
  const orgSlug = params.orgSlug as string;
  const tenantSlug = params.tenantSlug as string;
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useFormContext<CourseDetailsFormData>();

  const onSubmit = async (data: CourseDetailsFormData) => {
    const supabase = createClient();
    const slug = generateCourseSlug(data.title);

    const { error } = await supabase.from("courses").insert({
      title: data.title,
      description: data.description,
      category: data.category,
      price: data.price,
      level: data.level,
      price_currency: data.price_currency,
      tenant_id: data.tenant_id,
      thumbnail_url: data.thumbnail_url || null,
      slug,
    });

    if (error) {
      console.error("Failed to create course:", error);
      return;
    }

    router.push(
      `/${locale}/dashboard/orgs/${orgSlug}/platforms/${tenantSlug}/courses/${slug}`
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_400px]">
        {/* Left: Basic Info */}
        <div className="bg-card flex flex-col gap-8 rounded-2xl p-8">
          <div className="flex flex-col gap-4">
            <Heading title="Course Details" size="md" />
            <div className="flex flex-col gap-2">
              <Label htmlFor="title">Course Title</Label>
              <Input
                id="title"
                placeholder="e.g. Complete React Masterclass"
                aria-invalid={!!errors.title}
                {...register("title", { required: "Title is required" })}
              />
              {errors.title?.message && (
                <AnimatedErrorMessage>
                  {errors.title.message}
                </AnimatedErrorMessage>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe what students will learn..."
                className="min-h-28"
                aria-invalid={!!errors.description}
                {...register("description", {
                  required: "Description is required",
                })}
              />
              {errors.description?.message && (
                <AnimatedErrorMessage>
                  {errors.description.message}
                </AnimatedErrorMessage>
              )}
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="price">Price</Label>
                <InputGroup>
                  <InputGroupAddon align="inline-start">
                    <Popover>
                      <PopoverTrigger asChild>
                        <button
                          type="button"
                          className="text-muted-foreground flex cursor-pointer items-center gap-1 text-sm font-medium outline-none"
                        >
                          {CURRENCIES.find(
                            (c) => c.code === watch("price_currency")
                          )?.symbol ?? "$"}
                        </button>
                      </PopoverTrigger>
                      <PopoverContent
                        className="w-36 rounded-lg p-1.5! pr-0!"
                        align="start"
                        side="bottom"
                      >
                        <div className="flex max-h-36 flex-col gap-0.5 overflow-y-auto pr-1.5">
                          {CURRENCIES.map((c) => (
                            <button
                              key={c.code}
                              type="button"
                              className={cn(
                                "hover:bg-accent flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm transition-colors",
                                watch("price_currency") === c.code &&
                                  "bg-accent font-medium"
                              )}
                              onClick={() => setValue("price_currency", c.code)}
                            >
                              <span className="w-8 text-center">
                                {c.symbol}
                              </span>
                              <span>{c.code}</span>
                            </button>
                          ))}
                        </div>
                      </PopoverContent>
                    </Popover>
                  </InputGroupAddon>
                  <InputGroupInput
                    id="price"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    {...register("price", { valueAsNumber: true })}
                  />
                </InputGroup>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="instructor_id">Instructor</Label>
                <Select
                  value={watch("instructor_id")}
                  onValueChange={(value) => setValue("instructor_id", value)}
                >
                  <SelectTrigger id="instructor_id" className="w-full">
                    <SelectValue placeholder="Select instructor...">
                      <span className="flex items-center gap-2">
                        <Avatar className="size-6">
                          <AvatarImage
                            src={
                              profile.oauth_avatar_url ||
                              profile.avatar_url ||
                              ""
                            }
                            alt={profile.full_name || "User"}
                          />
                          <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-xs">
                            {profile.full_name
                              ?.split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        {profile.full_name}
                      </span>
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem className="group" value={profile.id}>
                      <span className="flex items-center gap-2">
                        <Avatar className="size-6">
                          <AvatarImage
                            src={
                              profile.oauth_avatar_url ||
                              profile.avatar_url ||
                              ""
                            }
                            alt={profile.full_name || "User"}
                          />
                          <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground group-hover:text-sidebar-primary-foreground! text-xs">
                            {profile.full_name
                              ?.split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        {profile.full_name}
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <Heading title="Categorization" />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={watch("category")}
                  onValueChange={(value) => setValue("category", value)}
                >
                  <SelectTrigger id="category" className="w-full">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="level">Level</Label>
                <Select
                  value={watch("level")}
                  onValueChange={(value) => setValue("level", value)}
                >
                  <SelectTrigger id="level" className="w-full">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    {LEVELS.map((level) => (
                      <SelectItem key={level} value={level}>
                        {level}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Thumbnail Upload */}
        <div className="bg-card flex flex-col justify-between rounded-2xl p-8">
          <ThumbnailUploader
            value={watch("thumbnail_url")}
            onChange={(url) => setValue("thumbnail_url", url)}
          />
          <div className="flex flex-1 flex-col items-start gap-2 py-6" />
          <Button size="lg" type="submit" disabled={isSubmitting}>
            {isSubmitting && <Spinner />}
            Create Course
          </Button>
        </div>
      </div>
    </form>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────

export default function NewCoursePage() {
  const { profile } = useDashboard();
  const { tenant } = useTenant();

  const form = useForm<CourseDetailsFormData>({
    defaultValues: {
      title: "",
      description: "",
      category: "",
      price: 0,
      instructor_id: profile.id,
      thumbnail_url: "",
      level: "",
      price_currency: "USD",
      tenant_id: tenant?.id ?? "",
    },
    mode: "onChange",
  });

  return (
    <CenterlizedPage className="max-w-5xl">
      <FormContextProvider form={form}>
        <div className="flex flex-col gap-8">
          <Heading
            title="Create New Course"
            description="Fill out the details below to set up your new course."
            size="sm"
          />
          <CourseBasicInfoForm />
        </div>
      </FormContextProvider>
    </CenterlizedPage>
  );
}
