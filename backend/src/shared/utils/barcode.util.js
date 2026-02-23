import bwipjs from 'bwip-js';

/**
 * Generates a Code128 barcode as a base64 PNG string.
 * @param {string} text - The barcode text (report ID or unique code)
 * @returns {Promise<string>} base64 encoded PNG
 */
export const generateBarcode = async (text) => {
    const png = await bwipjs.toBuffer({
        bcid: 'code128',
        text,
        scale: 3,
        height: 10,
        includetext: true,
        textxalign: 'center',
    });
    return `data:image/png;base64,${png.toString('base64')}`;
};
