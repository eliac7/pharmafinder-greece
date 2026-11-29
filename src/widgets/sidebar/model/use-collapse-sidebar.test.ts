import { act, renderHook } from "@testing-library/react";

import { useCollapseSidebar } from "./use-collapse-sidebar";

let mockIsMobile = true;
const mockSetSnapPoint = jest.fn();
jest.mock("@/shared/ui/sidebar", () => ({
  useSidebar: () => ({
    isMobile: mockIsMobile,
    setSnapPoint: mockSetSnapPoint,
  }),
}));
jest.mock("@/shared/lib/hooks/use-visual-viewport-snap-points", () => ({
  useVisualViewportSnapPoints: () => ({ defaultSnap: 150 }),
}));

describe("sidebar collapse", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockIsMobile = true;
    mockSetSnapPoint.mockClear();
  });
  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it("resets the mobile drawer and cancels repeated pending resets", () => {
    const { result } = renderHook(useCollapseSidebar);
    act(() => {
      result.current();
      result.current();
    });
    expect(mockSetSnapPoint.mock.calls).toEqual([[null], [null]]);
    act(() => {
      jest.advanceTimersByTime(50);
    });
    expect(mockSetSnapPoint.mock.calls).toEqual([[null], [null], [150]]);
  });

  it("does not change the desktop sidebar", () => {
    mockIsMobile = false;
    const { result } = renderHook(useCollapseSidebar);
    act(() => {
      result.current();
      jest.runAllTimers();
    });
    expect(mockSetSnapPoint).not.toHaveBeenCalled();
  });

  it("clears the delayed change when the list unmounts", () => {
    const { result, unmount } = renderHook(useCollapseSidebar);
    act(() => {
      result.current();
    });
    unmount();
    act(() => {
      jest.runAllTimers();
    });
    expect(mockSetSnapPoint.mock.calls).toEqual([[null]]);
  });
});
