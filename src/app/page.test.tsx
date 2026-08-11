import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import HomePage from "./page";

describe("HomePage", () => {
  beforeEach(() => localStorage.clear());

  it("renders the PersonalOS home heading", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", { name: /good morning/i }),
    ).toBeInTheDocument();
  });

  it("quick-adds 100 ml as an individual persisted water log", async () => {
    const user = userEvent.setup();
    render(<HomePage />);
    await waitFor(() => expect(screen.queryByText(/preparing your workspace/i)).not.toBeInTheDocument());

    await user.click(screen.getAllByRole("button", { name: /health/i })[0]);
    await user.click(screen.getByRole("button", { name: /add water/i }));
    await user.click(screen.getByRole("button", { name: /\+100 ml/i }));

    expect(screen.getByRole("heading", { name: /1,350 \/ 3,000 ml/i })).toBeInTheDocument();
    const saved = JSON.parse(localStorage.getItem("personalos.workspace.v2") ?? "{}");
    expect(saved.waterLogs.at(-1).amount).toBe(100);
  });
});
