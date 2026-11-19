/**
 * ابزارهای درخت دسته‌بندی (بدون وابستگی به سرور؛ در کلاینت و سرور قابل استفاده).
 * ورودی‌ها یک لیست تخت با `id` و `parentId` هستند که از قبل بر اساس ترتیب نمایش مرتب شده‌اند.
 */

export type TreeItem = { id: string; parentId: string | null };

export type Flattened<T> = T & { depth: number; childCount: number };

/** گروه‌بندی فرزندان هر گره؛ گره‌هایی که والدشان در لیست نیست، ریشه حساب می‌شوند. */
export function groupChildren<T extends TreeItem>(items: T[]): Map<string | null, T[]> {
  const ids = new Set(items.map((item) => item.id));
  const children = new Map<string | null, T[]>();
  for (const item of items) {
    const key = item.parentId && ids.has(item.parentId) ? item.parentId : null;
    const list = children.get(key);
    if (list) list.push(item);
    else children.set(key, [item]);
  }
  return children;
}

/** پیمایش عمقی درخت؛ خروجی به ترتیب نمایش و با عمق هر گره است. */
export function flattenTree<T extends TreeItem>(items: T[]): Flattened<T>[] {
  const children = groupChildren(items);
  const out: Flattened<T>[] = [];
  const visited = new Set<string>();

  const walk = (parentId: string | null, depth: number) => {
    for (const item of children.get(parentId) ?? []) {
      if (visited.has(item.id)) continue;
      visited.add(item.id);
      out.push({ ...item, depth, childCount: children.get(item.id)?.length ?? 0 });
      walk(item.id, depth + 1);
    }
  };
  walk(null, 0);

  // محافظت در برابر داده‌ی خراب (چرخه): گره‌های دیده‌نشده در انتها به‌عنوان ریشه
  for (const item of items) {
    if (!visited.has(item.id)) {
      visited.add(item.id);
      out.push({ ...item, depth: 0, childCount: children.get(item.id)?.length ?? 0 });
    }
  }
  return out;
}

/** شناسه‌ی خود گره و همه‌ی نوادگانش */
export function collectDescendantIds<T extends TreeItem>(items: T[], rootId: string): Set<string> {
  const children = groupChildren(items);
  const result = new Set<string>([rootId]);
  const stack = [rootId];
  while (stack.length > 0) {
    const current = stack.pop()!;
    for (const child of children.get(current) ?? []) {
      if (result.has(child.id)) continue;
      result.add(child.id);
      stack.push(child.id);
    }
  }
  return result;
}

/** زنجیره‌ی اجداد از ریشه تا خود گره */
export function getAncestorChain<T extends TreeItem>(items: T[], id: string): T[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  const chain: T[] = [];
  const seen = new Set<string>();
  let current = byId.get(id);
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    chain.unshift(current);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  return chain;
}

/** برچسب تورفته برای <option> در select های بومی */
export function indentLabel(label: string, depth: number): string {
  if (depth <= 0) return label;
  return `${"    ".repeat(depth - 1)}  └─ ${label}`;
}
