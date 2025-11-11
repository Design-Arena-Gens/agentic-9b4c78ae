import { WorkflowRun } from "@/types";

type AgentState = {
  runs: WorkflowRun[];
};

function getState(): AgentState {
  const globalTarget = globalThis as typeof globalThis & {
    __AGENT_STATE__?: AgentState;
  };

  if (!globalTarget.__AGENT_STATE__) {
    globalTarget.__AGENT_STATE__ = { runs: [] };
  }

  return globalTarget.__AGENT_STATE__;
}

export function recordRun(run: WorkflowRun) {
  const state = getState();
  state.runs = [run, ...state.runs].slice(0, 20);
}

export function getRuns(): WorkflowRun[] {
  return getState().runs;
}

export function getLatestRun(): WorkflowRun | undefined {
  return getState().runs.at(0);
}
