import { useMemo } from 'react';
import { PuzzleItem } from '../types';
import { getPuzzleThumbnailUrl } from '../utils/artworkRenderer';
import { getAvatarImgSrc, getPieceShapeImgSrc } from './Icons';

interface PuzzleCardProps {
  puzzle: PuzzleItem;
  isSolved?: boolean;
  onSelect: (puzzle: PuzzleItem) => void;
}

export function PuzzleCard({ puzzle, isSolved, onSelect }: PuzzleCardProps) {
  const thumbUrl = useMemo(() => getPuzzleThumbnailUrl(puzzle), [puzzle]);
  const avatarSrc = useMemo(
    () =>
      getAvatarImgSrc(
        puzzle.avatarInitials || puzzle.author.slice(0, 2).toUpperCase(),
        puzzle.avatarColor,
        puzzle.hasAvatarPhoto
      ),
    [puzzle.avatarInitials, puzzle.author, puzzle.avatarColor, puzzle.hasAvatarPhoto]
  );
  const shapeSrc = useMemo(() => getPieceShapeImgSrc(puzzle.shape), [puzzle.shape]);

  return (
    <button
      type="button"
      className={`jp-card ${puzzle.isHero ? 'is-hero' : ''}`}
      onClick={() => onSelect(puzzle)}
      title={`${puzzle.title} (${puzzle.pieces}) — ${puzzle.author}`}
    >
      <img
        src={thumbUrl}
        alt={puzzle.title}
        className="jp-card-img"
        loading="lazy"
      />
      {isSolved && <span className="jp-card-solved-badge">Ułożone ✓</span>}
      <div className="jp-card-overlay">
        <img
          src={avatarSrc}
          alt={puzzle.hasAvatarPhoto ? puzzle.author : ''}
          className="jp-avatar"
        />
        <span className="jp-card-title">{puzzle.title}</span>
        <span className="jp-card-meta">
          <span className="jp-card-count">{puzzle.pieces}</span>
          <img src={shapeSrc} alt="" className="jp-card-shape" />
        </span>
      </div>
    </button>
  );
}
