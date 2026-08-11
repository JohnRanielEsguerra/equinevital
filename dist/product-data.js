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
    ["Lower abdomen","Front midline below the navel","front"],["Base of neck","Back midline at the base of the neck","back"]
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
  ],["Rotate through the current Y-Age locations.","Use 1 to 3 days per week.","Apply in the morning to clean, dry skin and wear for up to 12 hours."],"assets/products/carnosine.webp",811,661,shopLinks.carnosine],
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

const modalProductDetails = {
  x39: { type:"patch", summary:"A LifeWave non-transdermal patch designed for daily wellness and active routines.", whoItsFor:"Adults exploring a simple morning wellness routine.", benefits:["Daily wellness routines","Exercise performance support","Strength and stamina support"], usage:["Apply one patch to clean, dry skin in the morning.","Choose a location shown in the current official placement guide.","Wear for up to 12 hours, then discard.","Keep well hydrated while using the product."], placementText:"Official LifeWave body reference. Use one of the marked X39 locations in the linked interactive guide.", placementImage:"assets/placement/official/lifewave-human-front.png" },
  x49: { type:"patch", summary:"A LifeWave non-transdermal patch for active performance and exercise-related wellness routines.", whoItsFor:"Adults focused on training, stamina and recovery following activity.", benefits:["Performance routines","Strength and stamina support","Recovery following exercise"], usage:["Apply one patch to clean, dry skin in the morning.","Use a location shown in the current official placement guide.","Wear for up to 12 hours, then discard.","Keep well hydrated."], placementText:"Official LifeWave body reference. Use one of the marked X49 locations in the linked interactive guide.", placementImage:"assets/placement/official/lifewave-human-front.png" },
  energyEnhancer: { type:"patch", summary:"A paired LifeWave patch system designed for active-day and physical-fitness routines.", whoItsFor:"Adults exploring support for activity, energy flow and fitness routines.", benefits:["Active-day routines","Physical fitness support","Whole-body wellness"], usage:["Use one white and one tan patch.","Place the WHITE patch on the RIGHT side and the TAN patch on the LEFT side.","Apply in the morning to clean, dry skin.","Wear for up to 12 hours and keep well hydrated."], placementText:"Always keep the paired direction correct: WHITE on RIGHT; TAN on LEFT.", placementImage:"assets/placement/official/lifewave-human-front.png" },
  icewave: { type:"patch", summary:"A paired LifeWave patch system commonly explored for comfort and post-activity routines.", whoItsFor:"Riders and horse owners exploring comfort-focused wellness guidance; audience-specific instructions must remain separate.", benefits:["Comfort routines","Post-activity routines","Convenient paired-patch use"], usage:["Use one white and one tan patch on two current guide locations.","Apply to clean, dry, undamaged skin.","Initially peel back only half the backing while locating a suitable site.","Wear for up to 12 hours and keep well hydrated."], placementText:"Official LifeWave rider body reference. Use the linked IceWave guide; do not convert rider locations into equine placement.", placementImage:"assets/placement/official/lifewave-human-front.png" },
  aeon: { type:"patch", summary:"A LifeWave Y-Age patch designed for relaxation and stress-management wellness routines.", whoItsFor:"Adults exploring a calm, balanced daily routine.", benefits:["Relaxation routines","Stress-management support","General wellness"], usage:["Rotate through the current Y-Age locations.","Use an Aeon patch 5–7 days per week.","Apply in the morning to clean, dry skin.","Wear for up to 12 hours and keep well hydrated."], placementText:"Official LifeWave body reference. Use the marked Y-Age locations in the linked guide and follow current combination directions.", placementImage:"assets/placement/official/lifewave-human-front.png" },
  carnosine: { type:"patch", summary:"A LifeWave Y-Age patch designed to complement exercise and physical-fitness routines.", whoItsFor:"Adults exploring an active-lifestyle wellness routine.", benefits:["Exercise routines","Physical fitness support","General wellness"], usage:["Rotate through the current Y-Age locations.","Use a Carnosine patch 1–3 days per week.","Apply in the morning to clean, dry skin.","Wear for up to 12 hours and keep well hydrated."], placementText:"Official LifeWave body reference. Carnosine frequency differs from Aeon and Glutathione; use the linked guide.", placementImage:"assets/placement/official/lifewave-human-front.png" },
  glutathione: { type:"patch", summary:"A LifeWave Y-Age patch for skin-appearance, relaxation and general wellness routines.", whoItsFor:"Adults exploring antioxidant-focused and recovery-oriented wellness routines.", benefits:["Skin-appearance support","Relaxation routines","General wellness"], usage:["Rotate through the current Y-Age locations.","Use a Glutathione patch 5–7 days per week.","Apply in the morning to clean, dry skin.","Wear for up to 12 hours and keep well hydrated."], placementText:"Official LifeWave body reference. Use the marked Y-Age locations and combination directions in the linked guide.", placementImage:"assets/placement/official/lifewave-human-front.png" },
  alavida: { type:"patch", summary:"A LifeWave patch designed to complement an evening skin-wellness routine.", whoItsFor:"Adults exploring a simple overnight personal-care routine.", benefits:["Skin-wellness routines","Evening use","Personal care"], usage:["Apply one patch to clean, dry skin before bed.","Use one of the locations in the current guide.","Wear for up to 12 hours, then discard."], placementText:"Use a current Alavida location shown by LifeWave.", placementImage:"assets/placement/official/lifewave-human-front.png" },
  sp6Complete: { type:"patch", summary:"A LifeWave patch designed to complement mindful eating, diet and exercise routines.", whoItsFor:"Adults exploring appetite-awareness as part of a healthy lifestyle.", benefits:["Mindful eating routines","Healthy lifestyle support","General wellbeing"], usage:["Apply one patch to a recommended location.","Rotate among the locations that best fit your routine.","Apply in the morning to clean, dry skin.","Wear for up to 12 hours and keep well hydrated."], placementText:"Use only current SP6 Complete locations from the official guide.", placementImage:"assets/placement/official/lifewave-human-front.png" },
  aculife: { type:"patch", summary:"An equine wellness patch presented for horse comfort and routine-care support.", whoItsFor:"Horse owners seeking product guidance that remains separate from rider placement information.", benefits:["Equine comfort routines","Post-activity routines","General horse wellness"], usage:["Use the five placements shown in the current official AcuLife IFU while standing safely at the horse's side.","Place TAN on the horse's LEFT and WHITE on the RIGHT exactly as shown in the IFU.","Apply to a clean, dry, undamaged area and monitor the horse.","Follow the current AcuLife IFU and consult a veterinarian for health concerns."], placementText:"The interactive placement section displays the current official AcuLife IFU, AL02IB-UNI1 R01.", placementImage:null },
  cellergizeMorning: { type:"supplement", summary:"A lemon-and-ginger morning wellness supplement with vitamins, minerals and amino acids.", whoItsFor:"Adults seeking morning nutrition that complements a daily wellness routine.", benefits:["Morning nutrition","Antioxidant and cellular-wellness support","Complements LifeWave patches"], usage:["Mix 2 scoops (13 g) with 16 fl oz (480 ml) of clean, filtered water.","Stir until fully dissolved.","Consume in the morning, with or without food.","Do not exceed the stated serving."], details:["Serving: 2 scoops (13 g)","Water: 16 fl oz / 480 ml","Lemon and ginger flavour","For adults 18 and over"] },
  cellergizeEvening: { type:"supplement", summary:"An evening supplement designed to complement a wind-down wellness routine.", whoItsFor:"Adults exploring a consistent evening nutrition routine.", benefits:["Evening wellness routine","Daily nutrition","Complements LifeWave patches"], usage:["Prepare only according to the current product label.","Consume as directed in the evening.","Do not exceed the stated serving."], details:["Supplement—not a patch","No placement instructions apply","Follow current packaging for serving and storage"] }
};

const officialPlacementUrl = "https://www.lifewave.com/lifewaveinc/home/patch-placement-guide";
const verifiedProductMedia = Object.freeze({
  aculife: Object.freeze([
    { src:"assets/videos/447980354-thumbnail.jpg", width:1280, height:720, alt:"Horse and rider in the official LifeWave AcuLife demonstration video", label:"Equine demonstration", category:"use" },
    { src:"assets/products/aculife.webp", width:7582, height:5302, alt:"AcuLife official product packaging", label:"Product packaging", category:"product" }
  ]),
  icewave: Object.freeze([
    { src:"assets/videos/723111100-thumbnail.jpg", width:1280, height:720, alt:"Presenter in a verified LifeWave patch placement demonstration video", label:"Placement demonstration", category:"use" },
    { src:"assets/placement/icewave/verified-use-method.svg", width:960, height:720, alt:"EquineVital verified IceWave white and tan patch use-method visual", label:"White and tan use method", category:"placement" },
    { src:"assets/products/icewave.webp", width:811, height:661, alt:"IceWave official product packaging", label:"Product packaging", category:"product" }
  ])
});
Object.entries(modalProductDetails).forEach(([key, modal]) => Object.assign(productDetails[key], modal, {
  productSourceUrl: productDetails[key].sourceUrl,
  placementSourceUrl: modal.type === "patch" ? officialPlacementUrl : null,
  lastVerified: "2026-08-07",
  mediaGallery: verifiedProductMedia[key] || [],
  cautions: modal.type === "patch"
    ? ["Remove if discomfort or skin irritation occurs.","For external use only; do not ingest or reuse.","Do not apply over wounds or damaged skin.","Consult a health professional when appropriate; do not use if pregnant, nursing or for children.","Store away from direct sunlight."]
    : ["Use as directed and do not exceed the stated serving.","Consult a qualified healthcare professional when appropriate.","Keep out of reach of children."],
  modalFaqs: [
    ["What is this product for?", modal.benefits[0] + " and related general-wellness routines."],
    ["When should I use it?", modal.usage[0]],
    [modal.type === "patch" ? "How long do I wear it?" : "How do I prepare it?", modal.type === "patch" ? "Follow the current guide; most listed patches may be worn for up to 12 hours before discarding." : modal.usage.join(" ")],
    ["Where can I confirm current guidance?", "Use the official source link in this modal or ask EquineVital."],
    ["Can availability vary?", "Yes. Products, packaging and guidance may vary by country."]
  ]
}));
