"use client";

import EmailStep from "@/components/shared/auth/EmailStep";
import OtpStep from "@/components/shared/auth/OtpStep";
import { SignInFlowProvider } from "@/contexts/auth/SignInFlowContext";
import MultistepProvider from "@/contexts/shared/MultistepContext";

export default function StudioSignInPage() {
  const steps = [<EmailStep key="email-step" />, <OtpStep key="otp-step" />];

  const stepConfigs = [
    {
      id: "email",
      title: "Email Verification",
      description: "Enter your email address",
    },
    {
      id: "otp",
      title: "OTP Verification",
      description: "Enter the verification code",
    },
  ];

  return (
    <div className="flex min-h-screen w-full flex-col">
      <div className="container-lg flex flex-1 items-center justify-center">
        <div className="flex min-w-full flex-col items-center justify-center space-y-4">
          <SignInFlowProvider>
            <MultistepProvider
              className="min-w-full"
              steps={steps}
              stepConfigs={stepConfigs}
              onComplete={() => {}}
              onError={() => {}}
            />
          </SignInFlowProvider>
        </div>
      </div>
      <footer className="w-full pb-6 pt-4 text-center">
        <p className="text-muted-foreground text-xs">
          Acadry &copy; 2026
        </p>
      </footer>
    </div>
  );
}
