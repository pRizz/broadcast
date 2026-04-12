import { describe, expect, it } from "vitest";
import {
  parseCreateLinkedAccountForm,
  parseToggleLinkedAccountForm,
} from "./forms";

function buildCreateFormData(authStatePath: string) {
  const formData = new FormData();
  formData.set("platform", "x");
  formData.set("label", "Primary X");
  formData.set("handle", "@openlinks");
  formData.set("authStatePath", authStatePath);
  formData.set("notes", "Main account");
  formData.set("isEnabled", "on");
  return formData;
}

describe("parseCreateLinkedAccountForm", () => {
  it("accepts a valid local auth state path", () => {
    const result = parseCreateLinkedAccountForm(
      buildCreateFormData("playwright/auth/x-primary.json"),
    );

    expect(result.authStatePath).toBe("playwright/auth/x-primary.json");
    expect(result.isEnabled).toBe(true);
  });

  it("rejects auth paths outside the local auth directory", () => {
    expect(() =>
      parseCreateLinkedAccountForm(buildCreateFormData("../secrets/auth.json")),
    ).toThrow(/playwright\/auth/);
  });
});

describe("parseToggleLinkedAccountForm", () => {
  it("parses a disabled toggle request", () => {
    const formData = new FormData();
    formData.set("accountId", "7");
    formData.set("isEnabled", "false");

    const result = parseToggleLinkedAccountForm(formData);

    expect(result).toEqual({
      accountId: 7,
      isEnabled: false,
    });
  });
});
