import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { stubClient } from "./test/client";


describe("App", () => {
  it("renderiza a tela inicial", async () => {
    render(<App createClient={stubClient} />);
    expect(screen.getByRole("heading", { level: 1, name: "Dominó ao vivo" })).toBeInTheDocument();
    expect(await screen.findByLabelText("Diagnóstico")).toBeInTheDocument();
  });
});
