export type QueueDestinationStatus = "pending" | "paused" | "canceled";
export type QueueIntent = "now" | "schedule";
export type QueueReadiness = "due" | "scheduled" | "paused" | "canceled";

export function resolveQueueScheduledFor(input: {
  intent: QueueIntent;
  maybeScheduledFor: string;
  now: Date;
}): Date {
  if (input.intent === "now") {
    return input.now;
  }

  const value = input.maybeScheduledFor.trim();

  if (!value) {
    throw new Error("Choose a local date and time for scheduled queueing.");
  }

  const scheduledFor = new Date(value);

  if (Number.isNaN(scheduledFor.getTime())) {
    throw new Error("Scheduled date/time is invalid.");
  }

  if (scheduledFor.getTime() <= input.now.getTime()) {
    throw new Error("Scheduled date/time must be in the future.");
  }

  return scheduledFor;
}

export function deriveQueueReadiness(input: {
  status: QueueDestinationStatus;
  scheduledFor: Date;
  now: Date;
}): QueueReadiness {
  if (input.status === "paused") {
    return "paused";
  }

  if (input.status === "canceled") {
    return "canceled";
  }

  return input.scheduledFor.getTime() <= input.now.getTime()
    ? "due"
    : "scheduled";
}

export function canPauseQueueDestination(
  status: QueueDestinationStatus,
): boolean {
  return status === "pending";
}

export function canResumeQueueDestination(
  status: QueueDestinationStatus,
): boolean {
  return status === "paused";
}

export function canCancelQueueDestination(
  status: QueueDestinationStatus,
): boolean {
  return status === "pending" || status === "paused";
}
