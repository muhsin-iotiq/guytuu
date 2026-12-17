"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type {
  PageFlip,
  PageFlipEvent,
} from "page-flip/dist/js/page-flip.module.js";
import { MENU_PAGES } from "@/data/menu-pages";
import { MenuPageView } from "./MenuPageView";

export type FlipBookHandle = {
  goNext: () => void;
  goPrev: () => void;
};

type FlipBookProps = {
  reducedMotion: boolean;
  interactive: boolean;
  playIntro: boolean;
  onIndexChange: (index: number) => void;
};

/** Movement (px) before a press becomes a drag instead of a tap. */
const DRAG_START = 8;
/** Share of the page width a released drag must cover to turn the page. */
const COMMIT_DISTANCE = 0.2;
/** Release speed (px/ms) that turns the page however short the drag. */
const COMMIT_VELOCITY = 0.35;
/** Taps left of this share of the width go back, the rest go forward. */
const TAP_PREV_ZONE = 0.4;

type Gesture = {
  pointerId: number;
  startX: number;
  startY: number;
  startTime: number;
  /** null until the press has moved far enough sideways to be a drag. */
  direction: "next" | "prev" | null;
  blocked: boolean;
  originX: number;
  originY: number;
  samples: { x: number; t: number }[];
};

export const FlipBook = forwardRef<FlipBookHandle, FlipBookProps>(
  function FlipBook(
    { reducedMotion, interactive, playIntro, onIndexChange },
    ref,
  ) {
    const rootRef = useRef<HTMLDivElement>(null);
    const bookRef = useRef<HTMLDivElement>(null);
    const pageFlipRef = useRef<PageFlip | null>(null);
    const gestureRef = useRef<Gesture | null>(null);
    const commitRef = useRef(false);
    const onIndexChangeRef = useRef(onIndexChange);
    onIndexChangeRef.current = onIndexChange;

    useImperativeHandle(ref, () => ({
      goNext: () => pageFlipRef.current?.flipNext("top"),
      goPrev: () => pageFlipRef.current?.flipPrev("top"),
    }));

    useEffect(() => {
      const root = rootRef.current;
      const book = bookRef.current;
      if (!root || !book) return;

      let cancelled = false;
      let pageFlip: PageFlip | null = null;
      let resizeObserver: ResizeObserver | null = null;
      let resizeFrame = 0;

      async function init() {
        const { PageFlip } = await import(
          "page-flip/dist/js/page-flip.module.js"
        );
        if (cancelled || !rootRef.current || !bookRef.current) return;

        const width = Math.max(320, rootRef.current.clientWidth);
        const height = Math.max(480, rootRef.current.clientHeight);
        const pages = bookRef.current.querySelectorAll(".menu-page");
        if (pages.length === 0) return;

        pageFlip = new PageFlip(bookRef.current, {
          width,
          height,
          size: "stretch",
          minWidth: width,
          maxWidth: Math.max(width, 2400),
          minHeight: height,
          maxHeight: Math.max(height, 2400),
          usePortrait: true,
          showCover: true,
          flippingTime: reducedMotion ? 280 : 860,
          drawShadow: true,
          showPageCorners: false,
          mobileScrollSupport: false,
          autoSize: false,
          maxShadowOpacity: 0.45,
          // Gestures are handled in this component (see onPointer*), not
          // by page-flip, whose own drag needs the page pulled almost all
          // the way across and picks the direction from where it started.
          useMouseEvents: false,
        });

        pageFlipRef.current = pageFlip;

        pageFlip.on("flip", (event: PageFlipEvent) => {
          onIndexChangeRef.current(Number(event.data));
        });

        pageFlip.on("init", () => {
          if (!cancelled && pageFlip) {
            onIndexChangeRef.current(pageFlip.getCurrentPageIndex());
          }
        });

        pageFlip.loadFromHTML(pages);

        // On release page-flip only completes a drag that crossed the far
        // edge; let the gesture handler decide instead. (The controller only
        // exists once pages are loaded.)
        const controller = pageFlip.getFlipController();
        controller.stopMove = () => {
          const calc = controller.calc;
          if (!calc) return;
          const pos = calc.getPosition();
          const rect = controller.getBoundsRect();
          const y = calc.getCorner() === "bottom" ? rect.height : 0;
          const turn = commitRef.current;
          controller.animateFlippingTo(
            pos,
            { x: turn ? -rect.pageWidth : rect.pageWidth, y },
            turn,
          );
        };

        // page-flip locks the page aspect ratio to the size it was created
        // with, which leaves gutters after a rotation or window resize. Keep
        // its page size in step with the stage so the page always fills it.
        resizeObserver = new ResizeObserver(() => {
          cancelAnimationFrame(resizeFrame);
          resizeFrame = requestAnimationFrame(() => {
            const stage = rootRef.current;
            if (!stage || !pageFlip) return;
            const settings = pageFlip.getSettings();
            const w = Math.max(320, stage.clientWidth);
            const h = Math.max(480, stage.clientHeight);
            if (settings.width === w && settings.height === h) return;
            settings.width = w;
            settings.height = h;
            settings.minWidth = w;
            settings.minHeight = h;
            settings.maxWidth = Math.max(w, 2400);
            settings.maxHeight = Math.max(h, 2400);
            pageFlip.update();
          });
        });
        resizeObserver.observe(rootRef.current);
      }

      void init();

      return () => {
        cancelled = true;
        cancelAnimationFrame(resizeFrame);
        resizeObserver?.disconnect();
        gestureRef.current = null;
        pageFlipRef.current?.destroy();
        pageFlipRef.current = null;
      };
    }, [reducedMotion]);

    function localPoint(event: ReactPointerEvent) {
      const rect = rootRef.current!.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    }

    function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
      const pageFlip = pageFlipRef.current;
      if (!interactive || !pageFlip || !event.isPrimary) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (pageFlip.getState() !== "read") return;

      const { x, y } = localPoint(event);
      event.currentTarget.setPointerCapture(event.pointerId);
      gestureRef.current = {
        pointerId: event.pointerId,
        startX: x,
        startY: y,
        startTime: event.timeStamp,
        direction: null,
        blocked: false,
        originX: 0,
        originY: 0,
        samples: [{ x, t: event.timeStamp }],
      };
    }

    function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
      const gesture = gestureRef.current;
      const pageFlip = pageFlipRef.current;
      if (!gesture || !pageFlip || event.pointerId !== gesture.pointerId) {
        return;
      }

      const { x, y } = localPoint(event);
      const dx = x - gesture.startX;
      const dy = y - gesture.startY;

      gesture.samples.push({ x, t: event.timeStamp });
      if (gesture.samples.length > 6) gesture.samples.shift();

      if (!gesture.direction) {
        if (Math.abs(dx) < DRAG_START || Math.abs(dx) < Math.abs(dy) * 0.75) {
          return;
        }
        gesture.direction = dx < 0 ? "next" : "prev";
        const index = pageFlip.getCurrentPageIndex();
        gesture.blocked =
          gesture.direction === "next"
            ? index >= pageFlip.getPageCount() - 1
            : index <= 0;
        if (gesture.blocked) return;

        // Grab the page by the edge it turns from, whichever half the
        // finger is on, so the swipe direction alone sets the direction.
        const width = rootRef.current!.clientWidth;
        gesture.originX = gesture.direction === "next" ? width - 2 : 2;
        gesture.originY = gesture.startY;
        pageFlip.startUserTouch({ x: gesture.originX, y: gesture.originY });
      }

      if (gesture.blocked) return;
      pageFlip.userMove(
        { x: gesture.originX + dx, y: gesture.originY + dy * 0.25 },
        true,
      );
    }

    function finishGesture(
      event: ReactPointerEvent<HTMLDivElement>,
      cancelled: boolean,
    ) {
      const gesture = gestureRef.current;
      const pageFlip = pageFlipRef.current;
      if (!gesture || event.pointerId !== gesture.pointerId) return;
      gestureRef.current = null;
      if (!pageFlip) return;

      const { x } = localPoint(event);
      const width = rootRef.current!.clientWidth;

      if (!gesture.direction) {
        if (cancelled) return;
        if (event.timeStamp - gesture.startTime > 600) return;
        if (gesture.startX < width * TAP_PREV_ZONE) pageFlip.flipPrev("top");
        else pageFlip.flipNext("top");
        return;
      }

      if (gesture.blocked) return;

      const first = gesture.samples[0];
      const elapsed = Math.max(1, event.timeStamp - first.t);
      const velocity = (x - first.x) / elapsed;
      const travel = x - gesture.startX;
      const sign = gesture.direction === "next" ? -1 : 1;
      const far = sign * travel > width * COMMIT_DISTANCE;
      const fast = sign * velocity > COMMIT_VELOCITY;
      const pulledBack = sign * velocity < -COMMIT_VELOCITY;

      commitRef.current = !cancelled && (fast || (far && !pulledBack));
      pageFlip.userStop({ x: gesture.originX + travel, y: gesture.originY });
    }

    return (
      <div
        ref={rootRef}
        className="flip-stage"
        data-interactive={interactive ? "true" : "false"}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(event) => finishGesture(event, false)}
        onPointerCancel={(event) => finishGesture(event, true)}
      >
        <div ref={bookRef} className="flip-book">
          {MENU_PAGES.map((page, index) => (
            <div
              key={page.id}
              className="menu-page"
              data-density={
                page.kind === "cover" || page.kind === "back" ? "hard" : "soft"
              }
            >
              <MenuPageView page={page} playIntro={playIntro && index === 0} />
            </div>
          ))}
        </div>
      </div>
    );
  },
);
