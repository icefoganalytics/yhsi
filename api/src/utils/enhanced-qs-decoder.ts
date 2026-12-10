import qs from "qs"

/**
 * Express's "extended" query parser with qs's array limit raised from 20 to 1000.
 * Past the limit qs turns an array into an object keyed by index, which would break
 * list filters such as GET /api/place?filters[includingNtsMapSheets][...]=105D.
 */
export function enhancedQsDecoder(params: string) {
  return qs.parse(params, {
    // Express's "extended" parser sets this; kept so existing routes parse queries as before.
    allowPrototypes: true,
    arrayLimit: 1000,
    strictNullHandling: true,
  })
}

export default enhancedQsDecoder
