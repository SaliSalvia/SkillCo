import { useSegments } from "expo-router";
import { useEffect } from "react";

import type { NotFoundReporterProps } from "./preview-not-found-reporter";

/**
 * Tells the dev preview host whether the embedded preview shows the not-found
 * screen.
 *
 * Expo Router keeps that screen after Fast Refresh delivers the missing route
 * file, so the preview host reloads the preview when the agent's turn ends.
 */
export function PreviewNotFoundReporter({ postToEditor }: NotFoundReporterProps) {
  const segments: string[] = useSegments();
  const notFound = segments.includes("+not-found");

  useEffect(() => {
    if (__DEV__) postToEditor({ type: "PREVIEW_ROUTE_NOT_FOUND_CHANGED", payload: { notFound } });
  }, [notFound, postToEditor]);

  return null;
}
