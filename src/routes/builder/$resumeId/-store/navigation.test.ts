import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { useNavigationStore } from "./navigation";

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

beforeEach(() => {
  useNavigationStore.setState({ navigateTo: null });
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("NavigationStore", () => {
  describe("initial state", () => {
    it("starts with navigateTo set to null", () => {
      const state = useNavigationStore.getState();
      expect(state.navigateTo).toBeNull();
    });
  });

  describe("setNavigateTo", () => {
    it("sets navigateTo to the specified section", () => {
      useNavigationStore.getState().setNavigateTo("basics");

      const state = useNavigationStore.getState();
      expect(state.navigateTo).toBe("basics");
    });

    it("supports all LeftSidebarSection values", () => {
      const sections = [
        "picture",
        "basics",
        "summary",
        "profiles",
        "experience",
        "education",
        "projects",
        "skills",
        "languages",
        "interests",
        "awards",
        "certifications",
        "publications",
        "volunteer",
        "references",
        "custom",
      ] as const;

      for (const section of sections) {
        useNavigationStore.getState().setNavigateTo(section);
        expect(useNavigationStore.getState().navigateTo).toBe(section);
      }
    });

    it("can be set back to null", () => {
      useNavigationStore.getState().setNavigateTo("experience");
      expect(useNavigationStore.getState().navigateTo).toBe("experience");

      useNavigationStore.getState().setNavigateTo(null);
      expect(useNavigationStore.getState().navigateTo).toBeNull();
    });

    it("replaces previous value when setting a new one", () => {
      useNavigationStore.getState().setNavigateTo("basics");
      expect(useNavigationStore.getState().navigateTo).toBe("basics");

      useNavigationStore.getState().setNavigateTo("experience");
      expect(useNavigationStore.getState().navigateTo).toBe("experience");
    });
  });
});
