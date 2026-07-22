import { trpc } from "@/lib/trpc";

/**
 * Returns a function `isVisible(navKey: string) => boolean`.
 * While settings are loading, all items default to visible to avoid flash of hidden content.
 */
export function useNavVisibility() {
  const { data: settings = [], isLoading } = trpc.navSettings.getAll.useQuery(undefined, {
    staleTime: 30_000, // cache for 30s to avoid re-fetching on every render
  });

  const isVisible = (navKey: string): boolean => {
    if (isLoading || settings.length === 0) return true; // default visible while loading
    const setting = settings.find(s => s.navKey === navKey);
    return setting ? setting.visible : true; // unknown keys default to visible
  };

  return { isVisible, isLoading };
}
