import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
  it("renderiza a tela inicial", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 1, name: "Dominó ao vivo" })).toBeInTheDocument();
  });
});
