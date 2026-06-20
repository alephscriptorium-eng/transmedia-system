import { describe, expect, test } from "bun:test";
import {
  ConversationValidationError,
  validateConversation,
} from "./conversations.ts";

describe("validateConversation", () => {
  test("accepts valid user-last conversation", () => {
    const job = validateConversation({
      messages: [{ role: "user", content: "hello" }],
      id: "job-1",
    });
    expect(job.id).toBe("job-1");
    expect(job.messages).toHaveLength(1);
  });

  test("rejects empty messages", () => {
    expect(() => validateConversation({ messages: [] })).toThrow(
      ConversationValidationError,
    );
  });

  test("rejects non-user last message", () => {
    expect(() =>
      validateConversation({
        messages: [
          { role: "user", content: "hi" },
          { role: "assistant", content: "hey" },
        ],
      }),
    ).toThrow(ConversationValidationError);
  });
});
