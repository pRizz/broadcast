import { describe, expect, it } from "vitest";
import {
  parseArchivePostDraftForm,
  parseCreatePostDraftForm,
  parseDeletePostDraftForm,
  parseQueuePostDraftForm,
  parseUpdateQueueDestinationStatusForm,
  parseUpdatePostDraftForm,
} from "./forms";

function buildDraftFormData(destinationIds = ["1", "2"]) {
  const formData = new FormData();
  formData.set("title", "Launch update");
  formData.set("body", "Draft body for every destination.");

  for (const destinationId of destinationIds) {
    formData.append("destinationAccountId", destinationId);
  }

  return formData;
}

describe("parseCreatePostDraftForm", () => {
  it("accepts a valid draft payload with multiple destinations", () => {
    const result = parseCreatePostDraftForm(buildDraftFormData());

    expect(result).toEqual({
      title: "Launch update",
      body: "Draft body for every destination.",
      destinationAccountIds: [1, 2],
    });
  });

  it("rejects an empty destination set", () => {
    expect(() => parseCreatePostDraftForm(buildDraftFormData([]))).toThrow(
      /Select at least one enabled linked account/,
    );
  });

  it("rejects duplicate destination ids", () => {
    expect(() =>
      parseCreatePostDraftForm(buildDraftFormData(["3", "3"])),
    ).toThrow(/at most once/);
  });
});

describe("parseUpdatePostDraftForm", () => {
  it("parses a valid draft update payload", () => {
    const formData = buildDraftFormData(["4"]);
    formData.set("draftId", "9");

    const result = parseUpdatePostDraftForm(formData);

    expect(result).toEqual({
      draftId: 9,
      title: "Launch update",
      body: "Draft body for every destination.",
      destinationAccountIds: [4],
    });
  });
});

describe("draft lifecycle forms", () => {
  it("parses archive requests", () => {
    const formData = new FormData();
    formData.set("draftId", "7");

    expect(parseArchivePostDraftForm(formData)).toEqual({
      draftId: 7,
    });
  });

  it("parses delete requests", () => {
    const formData = new FormData();
    formData.set("draftId", "11");

    expect(parseDeletePostDraftForm(formData)).toEqual({
      draftId: 11,
    });
  });

  it("parses immediate queue requests", () => {
    const formData = new FormData();
    formData.set("draftId", "13");
    formData.set("intent", "now");

    expect(parseQueuePostDraftForm(formData)).toEqual({
      draftId: 13,
      intent: "now",
      maybeScheduledFor: "",
    });
  });

  it("parses scheduled queue requests", () => {
    const formData = new FormData();
    formData.set("draftId", "13");
    formData.set("intent", "schedule");
    formData.set("scheduledFor", "2026-04-12T15:00");

    expect(parseQueuePostDraftForm(formData)).toEqual({
      draftId: 13,
      intent: "schedule",
      maybeScheduledFor: "2026-04-12T15:00",
    });
  });

  it("parses queue destination state updates", () => {
    const formData = new FormData();
    formData.set("queueDestinationId", "21");
    formData.set("nextStatus", "paused");

    expect(parseUpdateQueueDestinationStatusForm(formData)).toEqual({
      queueDestinationId: 21,
      nextStatus: "paused",
    });
  });
});
