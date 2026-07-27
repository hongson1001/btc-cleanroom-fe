/** Shape tối thiểu để render nhãn thiết bị (không phụ thuộc feature). */
export interface DeviceLike {
  id: string;
  name?: string | null;
  position?: string | null;
}

/** Nhãn đầy đủ (sidebar, danh sách, thẻ): ưu tiên tên. */
export const deviceLabel = (d: DeviceLike): string =>
  d.name || d.position || d.id;

/** Nhãn ngắn (ô lưới): ưu tiên vị trí. */
export const deviceTag = (d: DeviceLike): string => d.position || d.id;
