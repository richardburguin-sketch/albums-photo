import { useDroppable } from '@dnd-kit/core';
import { Fragment, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { usePhotoLabel } from '../library/PhotoTile';
import type { PhotoRecord } from '../library/types';
import { useThumbnailUrl } from '../library/useObjectUrls';
import { TEMPLATES, cropStyle, lowQuality, slotMm } from './layout';
import { SQUARE_30, type Box, type Crop, type Page, type PageSize } from './types';

export interface SlotRef {
  page: number;
  slot: number;
}

const boxStyle = (box: Box): CSSProperties => ({
  left: `${box.x}%`,
  top: `${box.y}%`,
  width: `${box.w}%`,
  height: `${box.h}%`,
});

const EMPTY_PHOTO = { name: '', takenAt: 0, status: 'ok', dateEstimated: false } as PhotoRecord;

/** The picture of a photo inside its slot, cropped so that it always fills the slot. */
function SlotPicture({
  photo,
  page,
  slot,
  crop,
  size,
}: {
  photo: PhotoRecord;
  page: Page;
  slot: number;
  crop: Crop;
  size: PageSize;
}) {
  const url = useThumbnailUrl(photo.id);
  const style = cropStyle(photo, slotMm(page.template, slot, size), crop);
  if (!url) return <span className="slot__placeholder" />;
  return (
    <img
      className="slot__img"
      src={url}
      alt=""
      draggable={false}
      style={{
        width: `${style.width}%`,
        height: `${style.height}%`,
        left: `${style.left}%`,
        top: `${style.top}%`,
      }}
    />
  );
}

interface SlotProps {
  page: Page;
  pageIndex: number;
  slot: number;
  photo: PhotoRecord | null;
  missing: boolean;
  selected: boolean;
  cropping: boolean;
  interactive: boolean;
  size: PageSize;
  onSelect(ref: SlotRef): void;
  onCropPreview?(crop: Crop): void;
  onCropKey?(event: KeyboardEvent<HTMLElement>): void;
}

function Slot({
  page,
  pageIndex,
  slot,
  photo,
  missing,
  selected,
  cropping,
  interactive,
  size,
  onSelect,
  onCropPreview,
  onCropKey,
}: SlotProps) {
  const { t } = useTranslation();
  const content = page.slots[slot] ?? null;
  const box = TEMPLATES[page.template].slots[slot]!;
  const total = page.slots.length;
  const photoLabel = usePhotoLabel(photo ?? EMPTY_PHOTO);
  const { setNodeRef, isOver } = useDroppable({
    id: `slot:${pageIndex}:${slot}`,
    data: { page: pageIndex, slot },
    disabled: !interactive,
  });
  const drag = useRef<{ x: number; y: number; crop: Crop } | null>(null);

  const label = content
    ? t('editor.slot.label', {
        number: slot + 1,
        total,
        photo: photo ? photoLabel : t('editor.slot.missing'),
      })
    : t('editor.slot.empty', { number: slot + 1, total });
  const warn = content && photo && lowQuality(photo, page.template, slot, content.crop, size);
  // The visible warning is part of the name (WCAG 2.5.3, label in name)
  const name = warn ? `${label}. ${t('editor.slot.lowQuality')}` : label;

  // Dragging the picture moves the visible part (crop mode only)
  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (!cropping || !content) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, crop: content.crop };
  };
  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const start = drag.current;
    if (!start || !photo || !onCropPreview) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const style = cropStyle(photo, slotMm(page.template, slot, size), start.crop);
    const overflowX = ((style.width - 100) / 100) * rect.width;
    const overflowY = ((style.height - 100) / 100) * rect.height;
    onCropPreview({
      zoom: start.crop.zoom,
      x: overflowX > 0 ? start.crop.x - (event.clientX - start.x) / overflowX : start.crop.x,
      y: overflowY > 0 ? start.crop.y - (event.clientY - start.y) / overflowY : start.crop.y,
    });
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  const className = [
    'slot',
    content ? 'slot--filled' : 'slot--empty',
    selected ? 'slot--selected' : '',
    cropping ? 'slot--cropping' : '',
    isOver ? 'slot--over' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const inner = (
    <>
      {content && photo && (
        <SlotPicture photo={photo} page={page} slot={slot} crop={content.crop} size={size} />
      )}
      {content && missing && <span className="slot__missing">{t('editor.slot.missing')}</span>}
      {!content && interactive && (
        <span className="slot__add" aria-hidden="true">
          +
        </span>
      )}
      {warn && interactive && (
        <span className="slot__warn" data-testid="quality-warning">
          {t('editor.slot.lowQuality')}
        </span>
      )}
    </>
  );

  if (!interactive) {
    return (
      <div className={className} style={boxStyle(box)}>
        {inner}
      </div>
    );
  }
  return (
    <div ref={setNodeRef} className="slot-wrap" style={boxStyle(box)}>
      <button
        type="button"
        className={className}
        aria-label={name}
        aria-pressed={selected}
        data-testid="slot"
        data-fingerprint={content?.fingerprint ?? ''}
        onClick={() => onSelect({ page: pageIndex, slot })}
        onKeyDown={cropping ? onCropKey : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {inner}
      </button>
    </div>
  );
}

interface PageViewProps {
  page: Page;
  pageIndex: number;
  albumTitle: string;
  byFingerprint: Map<string, PhotoRecord>;
  /** Trim size of the album's pages (EV-05); square 30 × 30 cm by default */
  size?: PageSize;
  interactive?: boolean;
  selected?: SlotRef | null;
  cropping?: boolean;
  onSelect?(ref: SlotRef): void;
  onCropPreview?(crop: Crop): void;
  onCropKey?(event: KeyboardEvent<HTMLElement>): void;
  onTextFocus?(): void;
  onTextChange?(box: number, text: string): void;
  onTextBlur?(): void;
}

/** One square page, drawn from its template (boxes in % of the page). */
export function PageView({
  page,
  pageIndex,
  albumTitle,
  byFingerprint,
  size = SQUARE_30,
  interactive = false,
  selected = null,
  cropping = false,
  onSelect = () => undefined,
  onCropPreview,
  onCropKey,
  onTextFocus,
  onTextChange,
  onTextBlur,
}: PageViewProps) {
  const { t } = useTranslation();
  const template = TEMPLATES[page.template];
  return (
    <div
      className={`page page--${page.template}`}
      style={{ aspectRatio: `${size.w} / ${size.h}` }}
      data-testid={interactive ? 'page' : undefined}
    >
      {template.slots.map((_, slot) => {
        const content = page.slots[slot] ?? null;
        const photo = content ? (byFingerprint.get(content.fingerprint) ?? null) : null;
        const isSelected = selected?.page === pageIndex && selected.slot === slot;
        return (
          <Slot
            key={slot}
            page={page}
            pageIndex={pageIndex}
            slot={slot}
            photo={photo}
            missing={Boolean(content) && !photo}
            selected={isSelected}
            cropping={isSelected && cropping}
            interactive={interactive}
            size={size}
            onSelect={onSelect}
            onCropPreview={onCropPreview}
            onCropKey={onCropKey}
          />
        );
      })}
      {template.texts.map((box, i) => {
        const raw = page.texts[i] ?? null;
        const value = box.role === 'title' ? (raw ?? albumTitle) : (raw ?? '');
        const className = `page__text page__text--${box.role}`;
        if (!interactive) {
          return (
            <div key={i} className={className} style={boxStyle(box)}>
              {value}
            </div>
          );
        }
        const field = (
          <textarea
            key={i}
            className={box.role === 'title' ? `${className} page__text--editable` : className}
            style={boxStyle(box)}
            value={value}
            rows={1}
            aria-label={box.role === 'title' ? t('editor.text.title') : t('editor.text.caption')}
            placeholder={box.role === 'caption' ? t('editor.text.placeholder') : undefined}
            onFocus={onTextFocus}
            onChange={(event) => onTextChange?.(i, event.target.value.replace(/\n/g, ' '))}
            onBlur={onTextBlur}
          />
        );
        if (box.role !== 'title') return field;
        // The cover title says it can be changed: a pencil, and a touch opens the field (A-RM-08)
        return (
          <Fragment key={i}>
            {field}
            <span
              className="page__edit"
              aria-hidden="true"
              data-testid="title-pencil"
              style={{ left: `${box.x + box.w}%`, top: `${box.y}%` }}
            >
              ✎
            </span>
          </Fragment>
        );
      })}
    </div>
  );
}
