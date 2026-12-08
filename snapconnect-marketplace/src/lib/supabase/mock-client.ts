/**
 * Mock Supabase client for local development / demo mode.
 * Returns realistic data for all tables without requiring a real Supabase project.
 */
import {
  MOCK_CITIES,
  MOCK_CATEGORIES,
  MOCK_PHOTOGRAPHERS,
  MOCK_PORTFOLIO_ITEMS,
  MOCK_SITE_SETTINGS,
} from "./mock-data";

// ── Helpers ──────────────────────────────────────────────────────────────────

function applyFilters(data: any[], filters: Record<string, any>): any[] {
  let result = [...data];
  for (const [col, val] of Object.entries(filters)) {
    if (val === undefined || val === null) continue;
    result = result.filter((row) => row[col] === val);
  }
  return result;
}

function applyContains(data: any[], col: string, values: any[]): any[] {
  return data.filter((row) =>
    Array.isArray(row[col]) && values.every((v) => row[col].includes(v))
  );
}

// ── Query builder ─────────────────────────────────────────────────────────────

function buildQuery(initialData: any[] | null) {
  let data: any[] = initialData ?? [];
  let filters: Record<string, any> = {};
  let containsFilters: Array<{ col: string; values: any[] }> = [];
  let orFilters: string | null = null;
  let isSingle = false;
  let isMaybeSingle = false;
  let limitN: number | null = null;
  let rangeFrom: number | null = null;
  let rangeTo: number | null = null;
  let countMode = false;
  let gteFilters: Array<{ col: string; val: any }> = [];
  let lteFilters: Array<{ col: string; val: any }> = [];
  let orderSpec: Array<{ col: string; asc: boolean; nullsFirst: boolean }> = [];
  let inFilter: { col: string; values: any[] } | null = null;
  let selectCols: string | null = null;

  const resolve = () => {
    let d = [...data];

    // Apply eq filters
    d = applyFilters(d, filters);

    // Apply in filter
    if (inFilter) {
      d = d.filter((row) => inFilter!.values.includes(row[inFilter!.col]));
    }

    // Apply contains filters
    for (const cf of containsFilters) {
      d = applyContains(d, cf.col, cf.values);
    }

    // Apply or filter (basic text search)
    if (orFilters) {
      const parts = orFilters.split(",");
      d = d.filter((row) =>
        parts.some((part) => {
          const m = part.match(/(\w+)\.ilike\.%(.+)%/);
          if (m) {
            const [, col, search] = m;
            return String(row[col] ?? "")
              .toLowerCase()
              .includes(search.toLowerCase());
          }
          return true;
        })
      );
    }

    // Apply gte filters
    for (const f of gteFilters) {
      d = d.filter(
        (row) => row[f.col] != null && Number(row[f.col]) >= Number(f.val)
      );
    }

    // Apply lte filters
    for (const f of lteFilters) {
      d = d.filter(
        (row) => row[f.col] != null && Number(row[f.col]) <= Number(f.val)
      );
    }

    // Apply ordering
    for (const ord of [...orderSpec].reverse()) {
      d.sort((a, b) => {
        const av = a[ord.col],
          bv = b[ord.col];
        if (av == null && bv == null) return 0;
        if (av == null) return ord.nullsFirst ? -1 : 1;
        if (bv == null) return ord.nullsFirst ? 1 : -1;
        if (av < bv) return ord.asc ? -1 : 1;
        if (av > bv) return ord.asc ? 1 : -1;
        return 0;
      });
    }

    const count = d.length;

    // Apply range
    if (rangeFrom !== null && rangeTo !== null) {
      d = d.slice(rangeFrom, rangeTo + 1);
    }

    // Apply limit
    if (limitN !== null) {
      d = d.slice(0, limitN);
    }

    // Project columns (simple comma-separated, ignoring nested)
    if (selectCols && selectCols !== "*") {
      const cols = selectCols
        .split(",")
        .map((c) => c.trim())
        .filter((c) => !c.includes("("));
      if (cols.length > 0 && cols[0] !== "*") {
        d = d.map((row) => {
          const out: any = {};
          for (const c of cols) {
            if (c in row) out[c] = row[c];
          }
          return out;
        });
      }
    }

    if (isSingle) {
      if (d.length === 0) return { data: null, error: { message: "No rows found" }, count };
      return { data: d[0], error: null, count };
    }
    if (isMaybeSingle) {
      return { data: d[0] ?? null, error: null, count };
    }
    return { data: d, error: null, count };
  };

  const q: any = {
    select: (cols?: string, opts?: any) => {
      selectCols = cols ?? "*";
      if (opts?.count) countMode = true;
      return q;
    },
    eq: (col: string, val: any) => {
      filters[col] = val;
      return q;
    },
    neq: (col: string, val: any) => {
      // Filter out rows where col equals val
      data = data.filter((row) => row[col] !== val);
      return q;
    },
    in: (col: string, values: any[]) => {
      inFilter = { col, values };
      return q;
    },
    contains: (col: string, values: any[]) => {
      containsFilters.push({ col, values });
      return q;
    },
    or: (filter: string) => {
      orFilters = filter;
      return q;
    },
    gte: (col: string, val: any) => {
      gteFilters.push({ col, val });
      return q;
    },
    lte: (col: string, val: any) => {
      lteFilters.push({ col, val });
      return q;
    },
    order: (col: string, opts?: any) => {
      orderSpec.push({
        col,
        asc: opts?.ascending !== false,
        nullsFirst: opts?.nullsFirst === true,
      });
      return q;
    },
    limit: (n: number) => {
      limitN = n;
      return q;
    },
    range: (from: number, to: number) => {
      rangeFrom = from;
      rangeTo = to;
      return q;
    },
    single: () => {
      isSingle = true;
      return resolve();
    },
    maybeSingle: () => {
      isMaybeSingle = true;
      return resolve();
    },
    // For awaiting the query directly
    then: (resolve_: any, reject: any) => {
      try {
        return Promise.resolve(resolve()).then(resolve_, reject);
      } catch (e) {
        return Promise.reject(e).catch(reject);
      }
    },
    // Mutation stubs
    insert: (_data: any) => Promise.resolve({ data: null, error: null }),
    update: (_data: any) => ({ eq: () => Promise.resolve({ data: null, error: null }) }),
    delete: () => ({ eq: () => Promise.resolve({ data: null, error: null }) }),
    upsert: (_data: any) => Promise.resolve({ data: null, error: null }),
  };

  return q;
}

// ── Table data map ────────────────────────────────────────────────────────────

function getTableData(table: string): any[] {
  switch (table) {
    case "cities":
      return MOCK_CITIES;
    case "categories":
      return MOCK_CATEGORIES;
    case "photographer_directory":
      return MOCK_PHOTOGRAPHERS;
    case "photographer_profiles":
      // The profile table has the same data shape. Demo user maps to first photographer.
      return [
        {
          ...MOCK_PHOTOGRAPHERS[0],
          user_id: "demo-user",
          public_phone: true,
          public_whatsapp: true,
          public_address: true,
          profile_status: "approved",
          view_count: 142,
        },
        ...MOCK_PHOTOGRAPHERS.slice(1).map((p) => ({
          ...p,
          user_id: p.id,
          public_phone: true,
          public_whatsapp: true,
          public_address: true,
          profile_status: "approved",
          view_count: 0,
        })),
      ];
    case "portfolio_items":
      return Object.values(MOCK_PORTFOLIO_ITEMS).flat();
    case "site_settings":
      return [MOCK_SITE_SETTINGS];
    case "users":
      return [
        {
          id: "demo-user",
          full_name: "Demo User",
          email: "demo@snapconnect.demo",
          phone: "+92-300-0000000",
          role: "photographer",
          suspended: false,
        },
      ];
    case "inquiries":
      return [];
    case "booking_inquiries":
      return [];
    case "reports":
      return [];
    default:
      return [];
  }
}

// ── Storage stub ──────────────────────────────────────────────────────────────

function storageBucket(bucket: string) {
  return {
    list: async () => ({ data: [], error: null }),
    upload: async () => ({ data: null, error: null }),
    remove: async () => ({ data: null, error: null }),
    getPublicUrl: (path: string) => ({
      data: { publicUrl: `https://mock.supabase.co/storage/v1/object/public/${bucket}/${path}` },
    }),
  };
}

// ── Auth stub ─────────────────────────────────────────────────────────────────

const mockAuth = {
  getUser: async () => ({ data: { user: null }, error: null }),
  signInWithPassword: async () => ({
    data: { user: null, session: null },
    error: { message: "Demo mode: auth disabled" },
  }),
  signUp: async () => ({
    data: { user: null, session: null },
    error: { message: "Demo mode: auth disabled" },
  }),
  signOut: async () => ({ error: null }),
  updateUser: async () => ({ data: null, error: { message: "Demo mode" } }),
  admin: {
    deleteUser: async () => ({ data: null, error: null }),
  },
};

// ── Mock client factory ───────────────────────────────────────────────────────

export function createMockClient() {
  return {
    from: (table: string) => {
      const data = getTableData(table);
      return buildQuery(data);
    },
    auth: mockAuth,
    storage: {
      from: storageBucket,
    },
  };
}
