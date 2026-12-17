import type { CSSProperties } from "react";

type PosterPageProps = {
  src: string;
  title: string;
  band?: string;
  edgeLeft?: string;
  edgeRight?: string;
};

export function PosterPage({
  src,
  title,
  band = "#51020c",
  edgeLeft,
  edgeRight,
}: PosterPageProps) {
  return (
    <div
      className="poster-page"
      style={
        {
          "--poster-band": band,
          "--poster-image": `url("${src}")`,
          "--poster-left": edgeLeft ? `url("${edgeLeft}")` : "none",
          "--poster-right": edgeRight ? `url("${edgeRight}")` : "none",
        } as CSSProperties
      }
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={title}
        className="poster-page__photo"
        draggable={false}
        decoding="async"
      />
    </div>
  );
}
