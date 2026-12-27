import { describe, expect, test } from "vitest";
import { ambienteLocal } from "./ambiente";

describe("supabase local", () => {
  test("should_answer_auth_health_when_local_stack_is_running", async () => {
    const { API_URL, PUBLISHABLE_KEY } = ambienteLocal();
    const resposta = await fetch(`${API_URL}/auth/v1/health`, { headers: { apikey: PUBLISHABLE_KEY } });
    expect(resposta.status).toBe(200);
  });
});
