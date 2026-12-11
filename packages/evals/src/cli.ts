import { runMockEvals, type MockEvalRun } from "./index";

function formatScore(name: string, result: MockEvalRun["results"][keyof MockEvalRun["results"]]) {
  const mark = result.passed ? "PASS" : "FAIL";
  return `  [${mark}] ${name.padEnd(22)} score=${String(result.score).padStart(3)}  ${result.summary}`;
}

function main() {
  const run = runMockEvals();
  const entries = Object.entries(run.results) as Array<
    [keyof MockEvalRun["results"], MockEvalRun["results"][keyof MockEvalRun["results"]]]
  >;

  console.log("MentorOS mock evals (fixture-only, offline)");
  console.log("==========================================");

  for (const [name, result] of entries) {
    console.log(formatScore(name, result));
  }

  console.log("------------------------------------------");
  console.log(run.passed ? "Overall: PASS" : "Overall: FAIL");

  if (!run.passed) {
    throw new Error("MentorOS mock evals failed");
  }
}

main();
