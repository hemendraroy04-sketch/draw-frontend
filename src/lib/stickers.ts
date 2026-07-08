export const STICKERS = Array.from({ length: 15 }, (_, i) => {
  const id = `cat-${String(i + 1).padStart(2, "0")}`;
  return { id, src: `/stickers/${id}.png` };
});

export function getStickerSrc(id: string): string | undefined {
  return STICKERS.find((s) => s.id === id)?.src;
}

export const STICKER_ICON = STICKERS[0].src;
