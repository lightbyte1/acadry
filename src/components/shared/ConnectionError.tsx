import { WifiOff } from "lucide-react";

export function ConnectionError() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20">
      <div className="bg-muted flex size-12 items-center justify-center rounded-full">
        <WifiOff className="text-muted-foreground size-6" />
      </div>
      <h2 className="text-lg font-medium">Connection error</h2>
      <p className="text-muted-foreground text-sm">
        Could not connect to the server. Please check your internet connection and try again.
      </p>
    </div>
  );
}
