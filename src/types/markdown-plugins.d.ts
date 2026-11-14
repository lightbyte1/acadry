declare module "markdown-it-task-lists" {
  interface TaskListsOptions {
    enabled?: boolean;
    label?: boolean;
    labelAfter?: boolean;
  }
  function taskLists(md: unknown, options?: TaskListsOptions): void;
  export default taskLists;
}

declare module "turndown-plugin-gfm" {
  import type TurndownService from "turndown";
  interface GfmPlugin {
    (turndownService: TurndownService): void;
  }
  export const gfm: GfmPlugin;
  export const tables: GfmPlugin;
  export const strikethrough: GfmPlugin;
  export const taskListItems: GfmPlugin;
}
