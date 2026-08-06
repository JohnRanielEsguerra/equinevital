const finalProducts = [
  ["aculife","AcuLife","®","horses","FOR HORSES ONLY","horse",["Equine wellness support"],[
    ["TAN patch — LEFT side","Left side of the horse","left"],
    ["WHITE patch — RIGHT side","Right side of the horse","right"]
  ],["Use only with current approved AcuLife equine guidance."],"assets/products/aculife.webp",7582,5302,shopLinks.aculife],
  ["icewave","IceWave","®","riders-and-horses","FOR RIDERS & HORSES","rider-and-horse",["Comfort routines","Recovery routines","Post-activity wellness"],[
    ["Around the selected target area","Rider guide; paired placement reference","human"],
    ["Clock Method","Rider guide","human"],
    ["LI4","Rider guide; exact coordinate awaiting approved reference","human"],
    ["GB20","Rider guide; exact coordinate awaiting approved reference","human"],
    ["Around tendons","Horse practitioner-experience area","horse"],
    ["Hocks","Horse practitioner-experience area","horse"],
    ["Fetlocks","Horse practitioner-experience area","horse"],
    ["Knees","Horse practitioner-experience area","horse"],
    ["Neck","Horse practitioner-experience area","horse"],
    ["Back muscles","Horse practitioner-experience area","horse"],
    ["Shoulder","Horse practitioner-experience area","horse"]
  ],["Use one WHITE patch and one TAN patch.","Apply to a clean, dry area and follow the appropriate current guidance.","Remove after the approved wear period."],"assets/products/icewave.webp",811,661,shopLinks.icewave],
  ["x39","X39","®","humans","FOR RIDERS","human",["General wellness","Vitality routines","Recovery routines"],[
    ["CV6","Below the navel","front"],["CV17","Center of chest","front"],["GV14","Base of neck","back"],["GV24.5","Forehead","front"]
  ],["Apply one patch in the morning.","Apply to clean, dry, unbroken skin.","Wear for up to 12 hours, remove after use and stay adequately hydrated.","Rotate placement points if desired."],"assets/products/x39.webp",811,661,shopLinks.x39],
  ["x49","X49","™","humans","FOR RIDERS","human",["Active lifestyle","Stamina routines","Everyday performance"],[
    ["GB34","Location description not supplied","front"],["CV6","Below the navel","front"],["ST36","Location description not supplied","front"],["GV14","Base of neck","back"]
  ],["Apply one patch in the morning.","Apply to clean, dry skin.","Wear for up to 12 hours and stay adequately hydrated."],"assets/products/x49.webp",811,661,shopLinks.x49],
  ["energyEnhancer","Energy Enhancer","®","humans","FOR RIDERS","human",["Activity support","Energy routines","Endurance routines"],[
    ["ST36","Location description not supplied","front"],["Lung 1","Location description not supplied","front"],["Kidney 1","Location description not supplied","front"]
  ],["Place the WHITE patch on the right side and TAN patch on the left side.","Apply in the morning to clean, dry, unbroken skin.","Wear for up to 12 hours and remove after use."],"assets/products/energy-enhancer.webp",811,661,shopLinks.energyEnhancer],
  ["aeon","Aeon","®","humans","FOR RIDERS","human",["Balance routines","Relaxation routines","Recovery routines"],[
    ["CV6","Below the navel","front"],["GV14","Base of neck","back"],["GV24.5","Forehead","front"]
  ],["Apply one patch in the morning.","Apply to clean, dry skin.","Wear for up to 12 hours and remove after use."],"assets/products/aeon.webp",811,661,shopLinks.aeon],
  ["glutathione","Glutathione","®","humans","FOR RIDERS","human",["Antioxidant wellness","Cellular wellbeing","Recovery routines"],[
    ["CV6","Below the navel","front"],["CV17","Center of chest","front"],["GV14","Base of neck","back"]
  ],["Apply one patch to clean, dry skin.","Wear for up to 12 hours and remove after use.","Follow current authorized frequency guidance."],"assets/products/glutathione.webp",811,661,shopLinks.glutathione],
  ["carnosine","Carnosine","®","humans","FOR RIDERS","human",["Cellular wellness","Active lifestyle","Recovery routines"],[
    ["CV6","Below the navel","front"],["CV17","Center of chest","front"],["Forehead","Forehead region","front"]
  ],["Apply in the evening to clean, dry skin.","Wear during sleep for up to 12 hours.","Remove after the wear period."],"assets/products/carnosine.webp",811,661,shopLinks.carnosine],
  ["alavida","Alavida","®","humans","FOR RIDERS","human",["Skin wellness","Personal care","Refreshed appearance"],[
    ["CV6","Below the navel","front"],["GV14","Base of neck","back"]
  ],["Apply one patch before bedtime to clean, dry skin.","Wear overnight for up to 12 hours.","Remove after the wear period."],"assets/products/alavida.webp",540,440,shopLinks.alavida],
  ["sp6Complete","SP6 Complete","®","humans","FOR RIDERS","human",["General wellness","Mindful eating routines","Everyday wellbeing"],[
    ["SP6","Location description not supplied","front"],["ST36","Location description not supplied","front"]
  ],["Apply one patch in the morning to clean, dry skin.","Wear for up to 12 hours.","Rotate placement locations when appropriate and remove after use."],"assets/products/sp6-complete.webp",811,661,shopLinks.sp6Complete],
  ["cellergizeMorning","Cellergize Morning","®","humans","FOR RIDERS","preparation",["Morning wellness routine"],[],[
    ["Prepare according to current product-label directions."],["Consume in the morning."]
  ],"assets/products/cellergize-morning.webp",1282,1334,shopLinks.cellergizeMorning],
  ["cellergizeEvening","Cellergize Evening","®","humans","FOR RIDERS","preparation",["Evening wellness routine"],[],[
    ["Prepare according to current product-label directions."],["Consume in the evening."]
  ],"assets/products/cellergize-evening.webp",2579,2667,shopLinks.cellergizeEvening]
];

const humanStandardInstructions = [
  "Apply to clean, dry, unbroken skin.",
  "Wear for up to 12 hours, then remove.",
  "Do not reuse a patch.",
  "Stay adequately hydrated.",
  "Discontinue use if significant irritation develops.",
  "Follow current product packaging and authorized Instructions for Use.",
  "Consult a qualified healthcare professional if pregnant, nursing, managing a medical condition or uncertain about use."
];

const horseStandardInstructions = [
  "Apply only to a clean, dry area where the patch can adhere securely.",
  "Do not apply over open wounds or significantly irritated skin.",
  "Remove after the approved wear period and monitor the horse during first-time use.",
  "Stop use if skin sensitivity or discomfort is observed.",
  "Consult a veterinarian for health concerns."
];

const productDescriptions = Object.freeze({
  aculife: "AcuLife is positioned by EquineVital as a non-invasive equine wellness patch intended to complement comfort, recovery, and routine horse-care practices.",
  icewave: "IceWave is presented as a non-invasive wellness patch that may complement comfort, recovery, and post-activity routines for riders and horses.",
  x39: "X39 is positioned within EquineVital as a general wellness and vitality patch designed to complement daily routines focused on energy, recovery, and overall wellbeing.",
  x49: "X49 is presented as a wellness-support option for active individuals looking to complement routines focused on stamina, strength, and everyday performance.",
  energyEnhancer: "Energy Enhancer is positioned as an activity-support patch for individuals looking to complement routines focused on natural energy, endurance, and daily performance.",
  aeon: "Aeon Y-AGE is presented as a wellness-support patch designed to complement routines focused on balance, recovery, relaxation, and overall wellbeing.",
  glutathione: "Glutathione Y-AGE is presented as an antioxidant-focused wellness patch designed to complement routines that support cellular wellbeing and recovery.",
  carnosine: "Carnosine Y-AGE is positioned as a general cellular-wellness patch that may complement active-lifestyle and recovery routines.",
  alavida: "Alavida is positioned as part of a skin and personal wellness routine, supporting a refreshed, balanced, and cared-for appearance.",
  sp6Complete: "SP6 Complete is positioned as a general wellness patch intended to complement healthy lifestyle routines, including mindful eating and everyday wellbeing."
});

const audienceDescriptions = Object.freeze({
  icewave: Object.freeze({
    horses: "IceWave is presented by EquineVital as a non-invasive wellness patch that may complement comfort, recovery, and post-activity routines for horses.",
    riders: "IceWave may complement comfort and recovery routines for riders following training, travel, or demanding activity."
  })
});

function pointRecord(productName, audience, [pointName, locationDescription, requiredBodyView]) {
  return {
    productName,
    audience,
    pointName,
    locationDescription,
    requiredBodyView,
    markerCoordinateStatus: "awaiting-coordinate-reference",
    referenceStatus: "supplied-name",
    reviewerStatus: "awaiting-coordinate-reference"
  };
}

const productDetails = Object.freeze(Object.fromEntries(finalProducts.map((record) => {
  const [key, productName, trademark, audience, publicBadge, placementType, purpose, points, instructions, imageAsset, imageWidth, imageHeight, sourceUrl] = record;
  const id = {
    energyEnhancer: "energy-enhancer",
    sp6Complete: "sp6-complete",
    cellergizeMorning: "cellergize-morning",
    cellergizeEvening: "cellergize-evening"
  }[key] || key;
  const placementPoints = points.map((point) => pointRecord(productName, audience, point));
  const isPreparation = placementType === "preparation";
  const standardInstructions = isPreparation ? [] : placementType === "horse" ? horseStandardInstructions : placementType === "rider-and-horse" ? [...humanStandardInstructions, ...horseStandardInstructions] : humanStandardInstructions;
  const placementArtwork = isPreparation ? {
    status: "verified",
    views: [{
      id: "preparation",
      label: "Preparation",
      imageSrc: `assets/placement/${key === "cellergizeMorning" ? "cellergize-morning" : "cellergize-evening"}/preparation-draft.svg`,
      imageAlt: `Original EquineVital ${productName} preparation infographic directing visitors to current product-label instructions.`,
      explanation: "Prepare using the current verified product-label directions. No serving quantity or water measurement is inferred."
    }]
  } : {
    status: "awaiting-coordinate-reference",
    views: [],
    message: "Placement artwork pending approved anatomical reference."
  };
  const safetyNotice = isPreparation
    ? "Use only according to current product packaging and applicable local guidance."
    : "For general wellness information only. Follow current authorized instructions and seek qualified professional advice when appropriate.";
  const image = imageAsset ? [imageAsset, imageWidth, imageHeight] : null;
  return [key, {
    id, productName, name: `${productName}${trademark}`, trademark, audience, publicBadge,
    guidanceType: placementType === "preparation" ? "preparation" : "placement",
    purpose, placementType, placementPoints, instructions, standardInstructions, safetyNotice,
    imageAsset, image, placementArtwork, referenceStatus: placementArtwork.status,
    approvalStatus: placementArtwork.status, sourceUrl, shopUrl: shopLinks[key],
    shopLabel: key === "aculife" ? "Check AcuLife Availability" : `Shop ${productName}`,
    description: productDescriptions[key] || `${productName} is presented for ${audience === "horses" ? "horses only" : "rider wellness use"} within the supplied EquineVital product classification.`,
    descriptionByAudience: audienceDescriptions[key] || null,
    quickFacts: [["Audience", publicBadge],["Placement type", placementType],["Reference status", placementArtwork.status],["Availability","Varies by country"]],
    bestFor: purpose,
    guidance: safetyNotice,
    faqs: [
      ["Who is this product for?", publicBadge.replace("FOR ","").toLowerCase() + "."],
      ["Are exact placement coordinates published?", placementArtwork.status === "verified" ? "This product uses a preparation guide rather than anatomical placement." : "No. Supplied point names are listed, while artwork awaits an approved coordinate reference."],
      ["Where can I confirm current guidance?", "Use the official product-information link or contact EquineVital."],
      ["Can availability vary?", "Yes. Availability and approved information may vary by country."],
      ["Can this replace professional care?", "No. Consult an appropriate healthcare or veterinary professional for health concerns."]
    ],
    resources: [[`Official ${productName} information`, sourceUrl]],
    contact: {
      inquiryType: "Product Guidance",
      subject: `Question about ${productName}`,
      message: `Hello, I would like guidance about ${productName} and its placement or use.`
    }
  }];
})));
