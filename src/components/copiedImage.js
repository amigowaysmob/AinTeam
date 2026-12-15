let copiedImage = null;

export const setCopiedImage = (img) => { copiedImage = img; };
export const getCopiedImage = () => copiedImage;
export const clearCopiedImage = () => { copiedImage = null; };