declare module "page-flip/dist/js/page-flip.module.js" {
  export interface PageFlipEvent {
    data: number | string;
  }

  export interface Point {
    x: number;
    y: number;
  }

  export interface FlipController {
    calc: {
      getPosition(): Point;
      getCorner(): "top" | "bottom";
    } | null;
    getBoundsRect(): { height: number; pageWidth: number };
    animateFlippingTo(
      start: Point,
      dest: Point,
      isTurned: boolean,
      needReset?: boolean,
    ): void;
    stopMove(): void;
  }

  export class PageFlip {
    constructor(element: HTMLElement, settings: Record<string, unknown>);
    loadFromHTML(items: NodeListOf<Element> | HTMLElement[]): void;
    on(event: "flip", callback: (e: PageFlipEvent) => void): void;
    on(event: "init", callback: (e: PageFlipEvent) => void): void;
    flipNext(corner?: "top" | "bottom"): void;
    flipPrev(corner?: "top" | "bottom"): void;
    getCurrentPageIndex(): number;
    getPageCount(): number;
    getSettings(): {
      width: number;
      height: number;
      minWidth: number;
      minHeight: number;
      maxWidth: number;
      maxHeight: number;
    };
    update(): void;
    getState(): "read" | "user_fold" | "fold_corner" | "flipping";
    startUserTouch(pos: Point): void;
    userMove(pos: Point, isTouch: boolean): void;
    userStop(pos: Point, isSwipe?: boolean): void;
    /** Internal controller; its members are not part of the public API. */
    getFlipController(): FlipController;
    destroy(): void;
  }
}
