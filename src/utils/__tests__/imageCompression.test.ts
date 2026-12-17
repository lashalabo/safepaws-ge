// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import {
  calculateScaledDimensions,
  compressImageToWebP,
} from '../imageCompression';

describe('imageCompression', () => {
  it('scales wide images proportionally down to 1080px', () => {
    expect(calculateScaledDimensions(2160, 1080, 1080)).toEqual({
      width: 1080,
      height: 540,
    });
    expect(calculateScaledDimensions(800, 600, 1080)).toEqual({
      width: 800,
      height: 600,
    });
  });

  it('rejects video files explicitly', async () => {
    const videoFile = new File(['fake-mp4'], 'clip.mp4', {
      type: 'video/mp4',
    });
    await expect(compressImageToWebP(videoFile)).rejects.toThrow(
      /Video uploads are not supported/i,
    );
  });

  it('rejects non-image files', async () => {
    const textFile = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    await expect(compressImageToWebP(textFile)).rejects.toThrow(
      /Only image files/i,
    );
  });
});
