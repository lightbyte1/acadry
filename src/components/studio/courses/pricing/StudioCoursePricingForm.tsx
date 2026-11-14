"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import AnimatedErrorMessage from "@/components/shared/AnimatedErrorMessage";
import { CoursePricingSaveBar } from "@/components/studio/courses/pricing/StudioCoursePricingSaveBar";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStudioCourse } from "@/contexts/studio/StudioCourseContext";
import {
  COURSE_CURRENCIES,
  CoursePricingFormData,
  useCoursePricingSchema,
} from "@/schemas/studio/course-pricing.schema";
import { createClient } from "@/supabase/client";
import { DollarSign } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function StudioCoursePricingForm() {
  const { course } = useStudioCourse();
  const initialPrice = Number(course.price ?? 0);
  const initialCurrency = course.price_currency ?? "USD";
  const translations = useTranslations("coursePricing");
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<CoursePricingFormData>({
    resolver: zodResolver(useCoursePricingSchema()),
    defaultValues: {
      price: initialPrice.toString(),
      currency: initialCurrency as CoursePricingFormData["currency"],
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty },
  } = form;

  const onSubmit = handleSubmit(async (data) => {
    setIsSubmitting(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("courses")
      .update({ price: Number(data.price), price_currency: data.currency })
      .eq("id", course.id);

    if (error) {
      toast.error(translations("saveError"));
      console.log(error);
      setIsSubmitting(false);
      return;
    }

    toast.success(translations("saveSuccess"));
    reset({ price: data.price, currency: data.currency });
    setIsSubmitting(false);
    router.refresh();
  });

  return (
    <div className="flex flex-col gap-8">
      <InputGroup className="max-w-md">
        <InputGroupAddon align="inline-start">
          <DollarSign className="text-muted-foreground size-4" />
        </InputGroupAddon>

        <InputGroupInput
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          placeholder="0.00"
          aria-invalid={!!errors.price}
          disabled={isSubmitting}
          {...register("price")}
        />
        <InputGroupAddon align="inline-end">
          <Controller
            control={control}
            name="currency"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="text-muted-foreground h-auto rounded-none border-none bg-transparent p-0 font-medium shadow-none focus-visible:ring-0">
                  <SelectValue>{field.value}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {COURSE_CURRENCIES.map((currency) => (
                    <SelectItem key={currency} value={currency}>
                      {currency}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </InputGroupAddon>
      </InputGroup>
      {errors.price && (
        <AnimatedErrorMessage>{errors.price.message}</AnimatedErrorMessage>
      )}

      <CoursePricingSaveBar
        isDirty={isDirty}
        isSubmitting={isSubmitting}
        onSave={async () => {
          await onSubmit();
        }}
        onDismiss={() => {
          reset();
        }}
      />
    </div>
  );
}
