import { describe, expect, it } from "vitest";
import type { BlueprintForm } from "../types/graph";
import { listFormFields } from "./fields";

const form: BlueprintForm = {
  id: "f1",
  name: "Demo",
  field_schema: {
    type: "object",
    properties: {
      email: { avantos_type: "short-text", type: "string", title: "Email" },
      button: { avantos_type: "button", type: "object" },
    },
  },
  ui_schema: {
    elements: [
      { type: "Control", scope: "#/properties/email", label: "Email label" },
    ],
  },
};

describe("listFormFields", () => {
  it("uses UI schema label for controls", () => {
    const fields = listFormFields(form);
    const email = fields.find((f) => f.key === "email");
    expect(email?.label).toBe("Email label");
    expect(email?.isPrefillTarget).toBe(true);
  });

  it("marks buttons as non-prefill targets", () => {
    const fields = listFormFields(form);
    const button = fields.find((f) => f.key === "button");
    expect(button?.isPrefillTarget).toBe(false);
  });
});
