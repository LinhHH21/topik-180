const HANGUL = /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]/;
const VIETNAMESE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

/** "ko" for Korean-only text so screen readers switch voice; undefined for Vietnamese or mixed text. */
export function koLang(text: string | undefined | null): "ko" | undefined {
  return text && HANGUL.test(text) && !VIETNAMESE.test(text) ? "ko" : undefined;
}
