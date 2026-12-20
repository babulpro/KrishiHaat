import { useMutation } from "@tanstack/react-query";
import { apiPost } from "@/lib/api";
import type { AiAssistantData } from "@/lib/types";

export function useAiAssistant() {
  return useMutation({
    mutationFn: (message: string) =>
      apiPost<AiAssistantData, { message: string }>(
        "/api/ai/harvest-assistant",
        { message },
      ),
  });
}
