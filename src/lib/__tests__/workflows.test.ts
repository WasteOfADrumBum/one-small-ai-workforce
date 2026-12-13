import { TaskStatus, WorkflowStatus } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  workflowRun: { findUnique: vi.fn(), update: vi.fn(), findUniqueOrThrow: vi.fn() },
  workflowTask: { update: vi.fn(), findFirst: vi.fn() },
  approval: { findFirst: vi.fn(), create: vi.fn() },
  executionLog: { create: vi.fn() },
  usageRecord: { create: vi.fn() },
}));

vi.mock("@/lib/prisma", () => ({ prisma: prismaMock }));

import { stepWorkflow } from "@/lib/workflows";

describe("stepWorkflow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it.each([WorkflowStatus.RUNNING, WorkflowStatus.PAUSED])(
    "leaves a %s run with a BLOCKED task unchanged until its approval is decided",
    async (status) => {
      const run = {
        id: "run-1",
        status,
        tasks: [
          { id: "a", status: TaskStatus.BLOCKED, sequence: 0, requiresApproval: true },
          { id: "b", status: TaskStatus.QUEUED, sequence: 1, requiresApproval: false },
        ],
        approvals: [],
      };
      prismaMock.workflowRun.findUnique.mockResolvedValue(run);

      await expect(stepWorkflow("run-1")).resolves.toBe(run);

      expect(prismaMock.workflowRun.update).not.toHaveBeenCalled();
      expect(prismaMock.workflowTask.update).not.toHaveBeenCalled();
      expect(prismaMock.executionLog.create).not.toHaveBeenCalled();
    },
  );
});
