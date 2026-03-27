import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  MessageCategory,
  MessageTemplate,
  Settings,
  ShopifyEvent,
  TriggerRule,
} from "../backend";
import { MessageStatus } from "../backend";
import { useActor } from "./useActor";

export function useAnalytics() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["analytics"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getAnalytics();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMessageLogs() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["messageLogs"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMessageLog();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useTemplates() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["templates"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTemplates();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useTriggerRules() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["triggerRules"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTriggerRules();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSettings() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["settings"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getSettings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpsertTemplate() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (template: MessageTemplate) => {
      if (!actor) throw new Error("No actor");
      return actor.upsertTemplate(template);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["templates"] }),
  });
}

export function useDeleteTemplate() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteTemplate(name);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["templates"] }),
  });
}

export function useUpsertTriggerRule() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (rule: TriggerRule) => {
      if (!actor) throw new Error("No actor");
      return actor.upsertTriggerRule(rule);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["triggerRules"] }),
  });
}

export function useDeleteTriggerRule() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteTriggerRule(name);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["triggerRules"] }),
  });
}

export function useSaveSettings() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (settings: Settings) => {
      if (!actor) throw new Error("No actor");
      return actor.updateSettings(settings);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["settings"] }),
  });
}

export type {
  MessageTemplate,
  TriggerRule,
  Settings,
  MessageCategory,
  ShopifyEvent,
};
export { MessageStatus };
