export type NotFoundReporterProps = {
  postToEditor: (envelope: { type: string; payload?: unknown }) => void;
};

/** The not-found report is for an embedded dev preview only; a phone has no editor to tell. */
export function PreviewNotFoundReporter(_props: NotFoundReporterProps) {
  return null;
}
