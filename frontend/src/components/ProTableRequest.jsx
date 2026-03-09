/**
 * Maps backend list response { data: { items, pagination } } to ProTable request format.
 * apiFn receives (params) where params has current, pageSize, and any table filters.
 */
export function useProTableRequest(apiFn) {
  return async (params) => {
    const { current = 1, pageSize = 10, ...rest } = params || {};
    try {
      const res = await apiFn({ page: current, limit: pageSize, ...rest });
      if (!res?.success) return { data: [], success: false, total: 0 };
      const data = res.data;
      const items = data?.items ?? (Array.isArray(data) ? data : []);
      const total = data?.pagination?.total ?? items.length;
      return { data: items, success: true, total };
    } catch {
      return { data: [], success: false, total: 0 };
    }
  };
}
