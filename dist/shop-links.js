const JOANNA_LIFEWAVE = Object.freeze({
  primary: "https://lifewave.com/joannawhittaker/store/products"
});

// Only Joanna's verified primary route is populated. Product-specific and
// enrollment URLs must not be inferred because attribution could be lost.
const shopLinks = Object.freeze(Object.fromEntries([
  "storefront", "aculife", "icewave", "x39", "x49", "energyEnhancer",
  "aeon", "glutathione", "carnosine", "alavida", "sp6Complete",
  "cellergizeMorning", "cellergizeEvening"
].map((key) => [key, JOANNA_LIFEWAVE.primary])));

const productAudiences = Object.freeze({
  aculife: "horses",
  icewave: "riders-and-horses",
  x39: "humans",
  x49: "humans",
  energyEnhancer: "humans",
  aeon: "humans",
  glutathione: "humans",
  carnosine: "humans",
  alavida: "humans",
  sp6Complete: "humans",
  cellergizeMorning: "humans",
  cellergizeEvening: "humans"
});
