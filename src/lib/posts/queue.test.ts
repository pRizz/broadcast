import { describe, expect, it } from "vitest";
import {
  canCancelQueueDestination,
  canPauseQueueDestination,
  canResumeQueueDestination,
  deriveQueueReadiness,
  resolveQueueScheduledFor,
} from "./queue";

describe("resolveQueueScheduledFor", () => {
  const now = new Date("2026-04-12T12:30:00");

  it("uses the current time for immediate queueing", () => {
    const scheduledFor = resolveQueueScheduledFor({
      intent: "now",
      maybeScheduledFor: "",
      now,
    });

    expect(scheduledFor).toEqual(now);
  });

  it("accepts a future local scheduled time", () => {
    const scheduledFor = resolveQueueScheduledFor({
      intent: "schedule",
      maybeScheduledFor: "2026-04-12T14:30",
      now,
    });

    expect(scheduledFor.toISOString()).toBe("2026-04-12T19:30:00.000Z");
  });

  it("rejects a past scheduled time", () => {
    expect(() =>
      resolveQueueScheduledFor({
        intent: "schedule",
        maybeScheduledFor: "2026-04-12T12:00",
        now,
      }),
    ).toThrow(/future/);
  });
});

describe("deriveQueueReadiness", () => {
  const now = new Date("2026-04-12T12:30:00Z");

  it("marks pending rows due once their time arrives", () => {
    expect(
      deriveQueueReadiness({
        status: "pending",
        scheduledFor: new Date("2026-04-12T12:00:00Z"),
        now,
      }),
    ).toBe("due");
  });

  it("marks pending future rows as scheduled", () => {
    expect(
      deriveQueueReadiness({
        status: "pending",
        scheduledFor: new Date("2026-04-12T13:00:00Z"),
        now,
      }),
    ).toBe("scheduled");
  });

  it("preserves paused and canceled states", () => {
    expect(
      deriveQueueReadiness({
        status: "paused",
        scheduledFor: now,
        now,
      }),
    ).toBe("paused");

    expect(
      deriveQueueReadiness({
        status: "canceled",
        scheduledFor: now,
        now,
      }),
    ).toBe("canceled");
  });
});

describe("queue destination actions", () => {
  it("allows pause, resume, and cancel only from safe states", () => {
    expect(canPauseQueueDestination("pending")).toBe(true);
    expect(canPauseQueueDestination("paused")).toBe(false);
    expect(canResumeQueueDestination("paused")).toBe(true);
    expect(canResumeQueueDestination("pending")).toBe(false);
    expect(canCancelQueueDestination("pending")).toBe(true);
    expect(canCancelQueueDestination("paused")).toBe(true);
    expect(canCancelQueueDestination("canceled")).toBe(false);
  });
});
