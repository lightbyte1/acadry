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
    <div className="container-xl my-auto flex h-full items-center justify-center">
      <div className="flex min-w-full flex-col items-center justify-center space-y-4">
        <SignInFlowProvider>
          <MultistepProvider
            className="min-w-full"
            steps={steps}
            stepConfigs={stepConfigs}
            onComplete={() => {
              console.log("Sign-in process completed!");
            }}
            onError={(error) => {
              console.error("Multistep error:", error);
            }}
          />
        </SignInFlowProvider>
      </div>
    </div>
  );
}
