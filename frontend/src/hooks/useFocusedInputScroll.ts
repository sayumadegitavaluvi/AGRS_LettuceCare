import { useCallback, useEffect, useRef } from "react";
import {
  Keyboard,
  ScrollView,
  TextInput,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";

// Lift as much of the form as possible above the keyboard, while keeping
// the focused input visible. Short forms can scroll all the way to the end.
export function useFocusedInputScroll() {
  const scrollRef = useRef<ScrollView>(null);
  const focusedInput = useRef<TextInput | null>(null);
  const viewportHeight = useRef(0);
  const contentHeight = useRef(0);
  const scrollOffset = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const generation = useRef(0);

  const cancelScroll = useCallback(() => {
    timers.current.forEach((timer) => clearTimeout(timer));
    timers.current = [];
    generation.current += 1;
  }, []);

  const scheduleScroll = useCallback(() => {
    cancelScroll();
    if (!focusedInput.current) return;
    const request = generation.current;

    const reveal = () => {
      const input = focusedInput.current;
      const scroll = scrollRef.current;
      const viewport = scroll?.getNativeScrollRef();
      if (!input || !input.isFocused() || !scroll || !viewport) return;

      const stillCurrent = () =>
        generation.current === request &&
        focusedInput.current === input &&
        scrollRef.current === scroll &&
        input.isFocused();

      viewport.measureInWindow((_x, viewportY, _width, measuredHeight) => {
        if (!stillCurrent()) return;
        const available = viewportHeight.current > 0
          ? Math.min(measuredHeight, viewportHeight.current)
          : measuredHeight;
        if (available <= 0) return;

        input.measureInWindow((_inputX, inputY, _inputWidth, inputHeight) => {
          if (!stillCurrent() || inputHeight <= 0) return;

          const current = Math.max(0, scrollOffset.current);
          const maxScroll = Math.max(0, contentHeight.current - available);
          if (contentHeight.current <= 0) return;

          // Prefer revealing the rest of the form, even when the input is
          // already visible. Never move the focused input above the viewport.
          // For long forms (registration), stop with the active field near
          // the top rather than jumping past it to the bottom of the form.
          const margin = 16;
          const focusTop = current + inputY - viewportY;
          const target = Math.min(maxScroll, Math.max(0, focusTop - margin));

          if (Math.abs(target - current) <= 2) return;
          if (maxScroll - target <= 2 && maxScroll > 2) {
            scroll.scrollToEnd({ animated: true });
          } else {
            scroll.scrollTo({ y: target, animated: true });
          }
        });
      });
    };

    // Recheck after the keyboard/layout animation and a keyboard-type switch.
    // These are bounded retries, not continuous polling.
    timers.current = [100, 350, 650].map((delay) => setTimeout(reveal, delay));
  }, [cancelScroll]);

  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", scheduleScroll);
    const change = Keyboard.addListener("keyboardDidChangeFrame", scheduleScroll);
    const hide = Keyboard.addListener("keyboardDidHide", cancelScroll);
    return () => {
      show.remove();
      change.remove();
      hide.remove();
      cancelScroll();
    };
  }, [scheduleScroll, cancelScroll]);

  const focusInput = useCallback((input: TextInput | null) => {
    focusedInput.current = input;
    scheduleScroll();
  }, [scheduleScroll]);

  const blurInput = useCallback((input: TextInput | null) => {
    if (focusedInput.current === input) {
      focusedInput.current = null;
      cancelScroll();
    }
  }, [cancelScroll]);

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    viewportHeight.current = event.nativeEvent.layout.height;
    scheduleScroll();
  }, [scheduleScroll]);

  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollOffset.current = event.nativeEvent.contentOffset.y;
  }, []);

  const onContentSizeChange = useCallback((_width: number, height: number) => {
    contentHeight.current = height;
    scheduleScroll();
  }, [scheduleScroll]);

  return { scrollRef, focusInput, blurInput, onLayout, onScroll, onContentSizeChange };
}
