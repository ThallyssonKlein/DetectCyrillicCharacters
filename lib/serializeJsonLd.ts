const LESS_THAN_SIGN = /</g;
const ESCAPED_LESS_THAN_SIGN = "\\u003c";

/** A raw "<" inside a value could close the surrounding script tag, so it is written as a unicode escape. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(LESS_THAN_SIGN, ESCAPED_LESS_THAN_SIGN);
}
