import type { ReactNode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { queryCityAction } from "../api/product-actions.api";
import type {
  CityActionItem,
  CityActionResponse,
  DutyTime,
} from "./product-action-types";
import { useProductCityPharmacies } from "./use-product-city";

jest.mock("../api/product-actions.api", () => ({ queryCityAction: jest.fn() }));
const fetchCity = jest.mocked(queryCityAction);

function page(
  name: string,
  nextCursor: string | null = null,
): CityActionResponse {
  const item: CityActionItem = {
    handle: name,
    name,
    address_short: "Οδός 1",
    city: "Αθήνα",
    public_id: null,
    phone: null,
    distance_km: null,
    latitude: 37.98,
    longitude: 23.72,
    is_frequent_duty: false,
    duty_summary: {
      data_status: "fresh",
      observed_at: null,
      is_on_duty: true,
      closes_at: null,
      periods: [],
    },
  };
  return {
    items: [item],
    returned_count: 1,
    has_more: nextCursor !== null,
    next_cursor: nextCursor,
    duty_coverage: { status: "fresh", complete: true, observed_at: null },
  };
}

function setup() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { client, wrapper };
}

describe("city pharmacy pagination", () => {
  beforeEach(() => fetchCity.mockReset());

  it("flattens cursor pages and stops at a null cursor", async () => {
    fetchCity
      .mockResolvedValueOnce(page("first", "cursor-2"))
      .mockResolvedValueOnce(page("second"));
    const { wrapper, client } = setup();
    const { result, unmount } = renderHook(
      () => useProductCityPharmacies("athina", "now"),
      { wrapper },
    );
    await waitFor(() =>
      expect(result.current.data?.items[0].name).toBe("first"),
    );
    expect(result.current.hasNextPage).toBe(true);
    await act(async () => {
      await result.current.fetchNextPage();
    });
    await waitFor(() =>
      expect(result.current.data?.items.map((item) => item.name)).toEqual([
        "first",
        "second",
      ]),
    );
    expect(fetchCity).toHaveBeenLastCalledWith(
      "athina",
      "now",
      "cursor-2",
      expect.any(AbortSignal),
    );
    expect(result.current.hasNextPage).toBe(false);
    unmount();
    client.clear();
  });

  it("retains incomplete coverage reported by any loaded page", async () => {
    const next = page("second");
    next.duty_coverage = {
      status: "partial",
      complete: false,
      observed_at: null,
    };
    fetchCity
      .mockResolvedValueOnce(page("first", "cursor-2"))
      .mockResolvedValueOnce(next);
    const { wrapper, client } = setup();
    const { result, unmount } = renderHook(
      () => useProductCityPharmacies("athina", "now"),
      { wrapper },
    );
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    await act(async () => {
      await result.current.fetchNextPage();
    });
    await waitFor(() =>
      expect(result.current.data?.duty_coverage.status).toBe("partial"),
    );
    unmount();
    client.clear();
  });

  it("does not append a late page from a previous city or time filter", async () => {
    let finishOldPage!: (response: CityActionResponse) => void;
    const oldPage = new Promise<CityActionResponse>((resolve) => {
      finishOldPage = resolve;
    });
    fetchCity
      .mockResolvedValueOnce(page("athina-first", "cursor-2"))
      .mockReturnValueOnce(oldPage)
      .mockResolvedValueOnce(page("peiraias-tomorrow"));
    const { wrapper, client } = setup();
    const initialProps: { city: string; time: DutyTime } = {
      city: "athina",
      time: "now",
    };
    const { result, rerender, unmount } = renderHook(
      ({ city, time }) => useProductCityPharmacies(city, time),
      { wrapper, initialProps },
    );
    await waitFor(() =>
      expect(result.current.data?.items[0].name).toBe("athina-first"),
    );
    let pending!: ReturnType<typeof result.current.fetchNextPage>;
    act(() => {
      pending = result.current.fetchNextPage();
    });
    await waitFor(() => expect(fetchCity).toHaveBeenCalledTimes(2));
    const signal = fetchCity.mock.calls[1][3];
    rerender({ city: "peiraias", time: "tomorrow" });
    await waitFor(() =>
      expect(result.current.data?.items[0].name).toBe("peiraias-tomorrow"),
    );
    expect(signal?.aborted).toBe(true);
    await act(async () => {
      finishOldPage(page("late-athina"));
      await pending;
    });
    expect(result.current.data?.items.map((item) => item.name)).toEqual([
      "peiraias-tomorrow",
    ]);
    unmount();
    client.clear();
  });

  it("refetches all visible pages using refreshed cursors", async () => {
    fetchCity
      .mockResolvedValueOnce(page("old-first", "old-cursor"))
      .mockResolvedValueOnce(page("old-second"))
      .mockResolvedValueOnce(page("new-first", "new-cursor"))
      .mockResolvedValueOnce(page("new-second"));
    const { wrapper, client } = setup();
    const { result, unmount } = renderHook(
      () => useProductCityPharmacies("athina", "now"),
      { wrapper },
    );
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    await act(async () => {
      await result.current.fetchNextPage();
    });
    await act(async () => {
      await result.current.refetch();
    });
    await waitFor(() =>
      expect(result.current.data?.items.map((item) => item.name)).toEqual([
        "new-first",
        "new-second",
      ]),
    );
    expect(fetchCity).toHaveBeenLastCalledWith(
      "athina",
      "now",
      "new-cursor",
      expect.any(AbortSignal),
    );
    unmount();
    client.clear();
  });
});
