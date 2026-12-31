"use client";

import { catchError, type ErrorInfo } from "next/error";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface SectionErrorProps {
  message: string;
}

/** Keeps a failed section from taking down the rest of the page. */
function SectionError({ message }: SectionErrorProps, { retry }: ErrorInfo) {
  return (
    <Card role="alert" className="items-center border px-5 py-8 text-center shadow-sm ring-0">
      <p className="text-sm text-muted-foreground">{message}</p>
      <Button variant="outline" className="h-10 px-4" onClick={() => retry()}>
        Try again
      </Button>
    </Card>
  );
}

export const SectionErrorBoundary = catchError(SectionError);
