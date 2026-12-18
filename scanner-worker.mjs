import {detectDocument} from './scanner-detect.mjs?v=1';
import {processScan} from './scanner-process.mjs?v=1';
import {encodeScan} from './scanner-media.mjs?v=1';

// One job at a time. Transfer pixel buffers instead of cloning on both sides.
self.onmessage = async ({data: {image, corners, options}}) => {
  try {
    if (corners) {
      const result = processScan(image, corners, options);
      if (typeof OffscreenCanvas !== 'undefined' && OffscreenCanvas.prototype.convertToBlob) {
        try {
          self.postMessage({result: await encodeScan(result)});
          return;
        } catch { /* Fall back to the window's encoder. */ }
      }
      self.postMessage({result}, [result.data.buffer]);
    } else {
      self.postMessage({result: detectDocument(image)});
    }
  } catch {
    self.postMessage({failed: true});
  }
};
