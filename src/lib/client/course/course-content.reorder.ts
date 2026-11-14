import type { ContentModule } from "@/types/index.t";

export interface LessonMoveUpdate {
  id: string;
  module_id: string | null;
  sort_order: number;
}

/**
 * Pure reorder logic shared by the tree's optimistic update and the
 * persistence step. Returns the new tree plus the exact row patches
 * that must be written to the database.
 */
export function applyModuleMove(
  modules: ContentModule[],
  activeId: string,
  overId: string | null
): { modules: ContentModule[]; updates: { id: string; sort_order: number }[] } | null {
  const from = modules.findIndex((m) => m.id === activeId);
  const to = modules.findIndex((m) => m.id === overId);
  if (from === -1 || to === -1 || from === to) return null;

  const next = [...modules];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);

  const updates = next.map((m, index) => ({
    id: m.id,
    sort_order: index,
  }));

  return {
    modules: next.map((m, index) => ({ ...m, sort_order: index })),
    updates,
  };
}

export function applyLessonMove(
  modules: ContentModule[],
  activeId: string,
  overId: string | null
): { modules: ContentModule[]; updates: LessonMoveUpdate[] } | null {
  const sourceModule = modules.find((m) =>
    m.lessons.some((l) => l.id === activeId)
  );
  if (!sourceModule) return null;

  const dragged = sourceModule.lessons.find((l) => l.id === activeId);
  if (!dragged) return null;

  let targetModuleId: string;
  let targetIndex: number;

  const overModule = modules.find((m) => m.id === overId);
  if (overModule) {
    // Dropped on a module (its header or an empty module) — append to it.
    targetModuleId = overModule.id;
    targetIndex = overModule.lessons.length;
  } else {
    const targetModule = modules.find((m) =>
      m.lessons.some((l) => l.id === overId)
    );
    if (!targetModule) return null;

    const rawIndex = targetModule.lessons.findIndex((l) => l.id === overId);
    if (rawIndex === -1) return null;

    targetModuleId = targetModule.id;
    let index = rawIndex;
    if (targetModuleId === sourceModule.id) {
      const from = sourceModule.lessons.findIndex((l) => l.id === activeId);
      if (index > from) index -= 1;
    }
    targetIndex = index;
  }

  // Build the new tree (shallow copies; splice in place per module).
  const next = modules.map((m) => ({ ...m, lessons: [...m.lessons] }));
  const source = next.find((m) => m.id === sourceModule.id)!;
  const fromIndex = source.lessons.findIndex((l) => l.id === activeId);
  source.lessons.splice(fromIndex, 1);

  const target = next.find((m) => m.id === targetModuleId)!;
  target.lessons.splice(
    Math.min(targetIndex, target.lessons.length),
    0,
    { ...dragged, module_id: targetModuleId }
  );

  const affected = new Set([sourceModule.id, targetModuleId]);
  const updates: LessonMoveUpdate[] = [];

  for (const m of next) {
    if (!affected.has(m.id)) continue;
    m.lessons = m.lessons.map((l, index) => {
      updates.push({ id: l.id, module_id: m.id, sort_order: index });
      return { ...l, sort_order: index, module_id: m.id };
    });
  }

  return { modules: next, updates };
}

/** Flattened tree order: [course root, module lessons…]. */
export function flattenTree(
  modules: ContentModule[],
  expandedModuleId: string | null
): (string | "course")[] {
  const order: (string | "course")[] = ["course"];
  for (const m of modules) {
    if (m.id !== expandedModuleId) continue;
    for (const l of m.lessons) order.push(l.id);
  }
  return order;
}
