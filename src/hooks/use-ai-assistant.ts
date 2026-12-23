import { useMutation } from "@tanstack/react-query";
import { apiPost } from "@/lib/api";
import type { AiAssistantData, AiAssistantPayload } from "@/lib/types";

export function useAiAssistant() {
  return useMutation({
    mutationFn: (payload: AiAssistantPayload) =>
      apiPost<AiAssistantData, AiAssistantPayload>(
        "/api/ai/harvest-assistant",
        payload,
      ),
  });
}
