import { create } from "zustand/react";

import type { LeftSidebarSection } from "@/utils/resume/section";

interface NavigationStoreState {
  navigateTo: LeftSidebarSection | null;
}

interface NavigationStoreActions {
  setNavigateTo: (section: LeftSidebarSection | null) => void;
}

type NavigationStore = NavigationStoreState & NavigationStoreActions;

export const useNavigationStore = create<NavigationStore>((set) => ({
  navigateTo: null,
  setNavigateTo: (section) => set({ navigateTo: section }),
}));
