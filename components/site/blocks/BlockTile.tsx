import { memo, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { TILE_COLORS, TILE_SHAPES, type TileState } from "./tiles";

interface BlockTileProps {
  tile: TileState;
  /** Position on a board, read back by its pointer handler. */
  index?: number;
  className?: string;
  style?: CSSProperties;
}

/** One coloured tile with a shape on it. Changing its state turns and recolours it. Decorative. */
function BlockTile({ tile, index, className, style }: BlockTileProps) {
  const { bg, fg } = TILE_COLORS[tile.color];
  return (
    <span
      data-tile={index}
      className={cn("block-tile", className)}
      style={{ "--tile-bg": bg, "--tile-fg": fg, "--tile-turn": tile.turn, ...style } as CSSProperties}
      aria-hidden
    >
      <svg viewBox="0 0 100 100" fill="currentColor">
        {tile.shape !== null && <path d={TILE_SHAPES[tile.shape].d} />}
      </svg>
    </span>
  );
}

export default memo(BlockTile);
