import React, { useEffect } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  A2UIProvider,
  A2UIRenderer,
  basicCatalog,
  useA2UIActions,
} from "@copilotkit/a2ui-renderer";

// Use the real renderer and web_core, unlike the bridge-focused App tests.
function Fixture({ text }: { text: string }) {
  const { processMessages } = useA2UIActions();
  useEffect(() => {
    processMessages([
      {
        createSurface: {
          surfaceId: "preview",
          catalogId: "https://a2ui.org/specification/v0_9/basic_catalog.json",
        },
      },
    ]);
  }, [processMessages]);
  useEffect(() => {
    processMessages([
      {
        updateComponents: {
          surfaceId: "preview",
          components: [{ id: "root", component: "Text", text }],
        },
      },
    ]);
  }, [processMessages, text]);
  return <A2UIRenderer surfaceId="preview" />;
}

describe("patched A2UI runtime", () => {
  it("renders a real basic-catalog fixture and updates its text", async () => {
    const view = render(
      <A2UIProvider catalog={basicCatalog}>
        <Fixture text="Preview from the real catalog" />
      </A2UIProvider>,
    );
    expect(await screen.findByText("Preview from the real catalog")).toBeDefined();
    view.rerender(
      <A2UIProvider catalog={basicCatalog}>
        <Fixture text="Updated preview" />
      </A2UIProvider>,
    );
    expect(await screen.findByText("Updated preview")).toBeDefined();
    expect(screen.queryByText("Preview from the real catalog")).toBeNull();
  });
});
