# Public Asset Credits

Accessed 27 July 2026.

## Professional partnership section and onboarding guide

Updated 6 August 2026. All partnership photography is locally hosted and reused under the documented Pexels License entries in the Trusted Experiences photographic carousel below.

- Section background: `stable-care.jpg`, Tom Fisk, https://www.pexels.com/photo/people-with-a-horse-in-stables-13154677/
- Modal hero only: `horse-training.jpg`, Calvin Seng, https://www.pexels.com/photo/indoor-horse-training-in-equestrian-arena-34301904/
- No stock photograph, product pack, fake dashboard, or simulated LifeWave screen is used in the onboarding walkthrough.
- Compensation visual: `lifewave-compensation-plan-us-r01.pdf`, official LifeWave U.S. Compensation Plan LW0052-US-EN R01, downloaded from the current document linked by LifeWave's official Brand Partner page on 6 August 2026. The modal embeds a local copy at the official Nine Ways to Earn overview.

Modifications are limited to responsive CSS cropping, focal positioning, and forest overlays. The photographs do not depict EquineVital or LifeWave personnel.

## Trusted Experiences photographic carousel

Updated and accessed 29 July 2026. This section supersedes the earlier testimonial-artwork notes below. Commissioned illustrations and testimonial vector artwork are no longer used by public cards and are removed from the production build.

All representative photographs use the Pexels License and are stored locally. They are labelled “Representative equestrian imagery” and do not depict the attributed testimonial author.

- Barrel racing: Breno Cardoso, https://www.pexels.com/photo/horseback-rider-performing-barrel-racing-at-sunset-37201779/
- Sunset competition: Breno Cardoso, https://www.pexels.com/photo/equestrian-rider-competes-in-sunset-barrel-racing-37201802/
- Dressage: Mark Thomas, https://www.pexels.com/photo/equestrian-rider-in-outdoor-dressage-arena-31549461/
- Equine veterinary care: Barbara Olsen, https://www.pexels.com/photo/a-person-holding-the-brown-horse-7882317/
- Horse training: Calvin Seng, https://www.pexels.com/photo/indoor-horse-training-in-equestrian-arena-34301904/
- Rodeo: Jean Gc, https://www.pexels.com/photo/cowboy-riding-horse-at-rodeo-17147789/
- Stable care: Tom Fisk, https://www.pexels.com/photo/people-with-a-horse-in-stables-13154677/
- Owner connection: Ayşenur, https://www.pexels.com/photo/horse-in-stable-petted-by-someone-10560152/
- Horse wellness: Halise Nur Özcanlı, https://www.pexels.com/photo/close-up-of-horse-with-person-s-hand-in-stable-28644246/
- Ranch care: RDNE Stock project, https://www.pexels.com/photo/a-woman-touching-the-horse-on-the-stable-8624642/

Modifications are limited to Pexels delivery resizing plus non-destructive responsive CSS cropping, focal positioning, and gradient overlays. Full per-testimonial assignments are recorded in `data/testimonial-image-manifest.json`.

## Trusted Experiences image-led carousel update

Updated 29 July 2026.

Every public Trusted Experiences card contains a locally hosted visual. Decorative equine artwork is explicitly identified as non-person-specific and is never presented as the named author.

- Roy Cooper uses a documented public-domain 1976 publicity portrait from Wikimedia Commons. Full provenance remains recorded in `PUBLIC_TESTIMONIAL_PORTRAIT_RESEARCH.md`.
- `barrel-racing-source.png`, `dressage-source.png`, and `veterinary-source.png` are original commissioned artwork generated for EquineVital with OpenAI image generation. They depict anonymous equestrian subjects and are not representations of testimonial authors.
- `rodeo-motion.svg`, `horse-training.svg`, `ranch-wellness.svg`, `competition-focus.svg`, `owner-connection.svg`, and `performance-recovery.svg` are original EquineVital vector artworks.
- CSS applies non-destructive responsive cropping, overlays, and gradients; it does not alter identities or source artwork.
- Image source, credit, discipline, type, alternative text, and person-specific status are recorded in `data/testimonial-image-manifest.json`.
- No artwork is assigned to more than two stories, adjacent assignments are distinct, and the first six stories use distinct imagery.

## Trusted Experiences portraits

No portrait photographs are currently published in the “Trusted Experiences” section.

- Identity verification status: No identity-verified portrait with documented website reuse permission is on file for any retained profile.
- Display treatment: Branded initials-and-discipline placeholders carrying the visible notice “Portrait not published.”
- Image source URL: Not applicable.
- Image credit: No portrait published.
- Image licence or permission status: Not applicable; no portrait file is rendered, downloaded, hotlinked or redistributed.
- Data record: Each profile in `experiences-data.js` records `imageUrl`, `imageAlt`, `imageSourceUrl`, `imageCredit`, `imageLicence`, and `imageVerified`.
- Publication rule: A portrait may render only when `imageVerified` is explicitly `true` and a locally hosted, authorised `imageUrl` is present.

## Science section

Updated 7 August 2026. The unified Science & Research section reuses three locally hosted, licensed photographs. No image is hotlinked and none depicts a LifeWave clinical study.

- Phototherapy: `assets/images/science/horse-leg-examination-barbara-olsen.webp` — Barbara Olsen, Pexels License, source documented below.
- Acupressure: `assets/images/testimonials/photos/horse-wellness.jpg` — Halise Nur Özcanlı, Pexels License, https://www.pexels.com/photo/close-up-of-horse-with-person-s-hand-in-stable-28644246/. Reused as general hand-and-horse educational imagery; it does not depict a treatment or study.
- Light Science: `assets/images/science/usda-equine-thermography-calibration.jpg` — Christophe Paul / USDA, public domain, source documented below.

### `assets/images/science/horse-leg-examination-barbara-olsen.webp`

- Original source page: https://www.pexels.com/photo/a-person-holding-the-brown-horse-7882317/
- Photographer: Barbara Olsen
- License: Pexels License
- Required attribution: Attribution is not required by the Pexels License; visible courtesy credit is provided as “Photo by Barbara Olsen via Pexels.”
- Local processing: Official Pexels image delivery, resized to 1400 pixels wide and encoded as WebP.
- Appears in: “The Science Behind Phototherapy” as the primary equine-care photograph.
- Notes: The image is illustrative and does not depict AcuLife testing or an EquineVital study.

### `assets/images/science/usda-equine-thermography-calibration.jpg`

- Original source page: https://commons.wikimedia.org/wiki/File:Kentucky_Celebration_Harrodsburg-APHIS-15-16_September_2023_(20230916-CDP-APHIS-0019).jpg
- Photographer: Christophe Paul, United States Department of Agriculture
- License: Public domain; work of the United States Department of Agriculture
- Required attribution: None legally required; visible courtesy credit is provided as “USDA photo by Christophe Paul, public domain, via Wikimedia Commons.”
- Local processing: Official Wikimedia Commons 1400 × 933 thumbnail.
- Appears in: “The Science Behind Phototherapy” as an example of thermography equipment used in equine assessment.
- Notes: The photograph does not show AcuLife testing. Thermography measures surface-temperature patterns and does not by itself diagnose pain or establish treatment effectiveness.
## Product placement references

- **LifeWave placement-guide front and back body visuals:** LifeWave official Patch Uses & Placement Guide, retrieved 7 August 2026 from `https://www.lifewave.com/lifewaveinc/home/patch-placement-guide`. Copyright LifeWave; retained locally only as supporting product-guidance assets. Local files: `assets/placement/official/lifewave-human-front.png` and `assets/placement/official/lifewave-human-back.png`.

## Product-use conversion gallery and modal media

Updated and verified 7 August 2026. These assets were already locally hosted for approved EquineVital product education and existing product/video interfaces. No image is hotlinked and no permissive licence is asserted for LifeWave-owned material.

- `assets/videos/447980354-thumbnail.jpg` — LifeWave Inc, official AcuLife video thumbnail, source page `https://vimeo.com/447980354`, LifeWave copyright. Used for horse-use context in the early gallery and AcuLife modal.
- `assets/videos/723111100-thumbnail.jpg` — LifeWave Inc, official patch-placement video thumbnail, source page `https://vimeo.com/723111100`, LifeWave copyright. Used for rider/application context in the early gallery and IceWave modal.
- `assets/products/*.webp` — official product packaging artwork sourced from the corresponding LifeWave product pages. LifeWave copyright; used only for product identification and education. Per-product source URLs are recorded in `data/product-photo-library.json` and `data/product-image-manifest.json`.
- `assets/placement/*/verified-use-method.svg` — original EquineVital instructional artwork based on verified written use directions. These visuals explain method and orientation only; they intentionally do not claim anatomical coordinates.

The full local filename, source page, organisation, reuse status, product, intended use and verification date are recorded in `data/product-image-manifest.json`. Where no verified, reusable product-specific use or placement image is available, `data/product-photo-library.json` records the fallback explicitly instead of substituting another product’s imagery.

Current-use clarification (7 August 2026): video thumbnails remain connected only to the existing verified video/product interfaces. The early campaign uses only approved product assets and product-specific EquineVital placement/method artwork.

The early campaign's X39 tile opens the official LifeWave X39 placement video (`https://www.youtube.com/watch?v=AQgRoIZZkcA`) through YouTube's privacy-enhanced embed domain. No frame or thumbnail from that video is downloaded or republished. AcuLife and IceWave use existing approved local product packaging; IceWave is paired with original EquineVital product-specific method artwork.

### Superseded everyday-use campaign context

Historical record only. These two earlier context photographs are no longer used by the everyday-use campaign.

- Horse context: `assets/images/testimonials/photos/horse-wellness.jpg` — Halise Nur Özcanlı, Pexels License, https://www.pexels.com/photo/close-up-of-horse-with-person-s-hand-in-stable-28644246/. Product association: separate AcuLife packaging inset; audience: horses.
- Rider context: `assets/images/testimonials/photos/dressage.jpg` — Mark Thomas, Pexels License, https://www.pexels.com/photo/equestrian-rider-in-outdoor-dressage-arena-31549461/. Product association: separate IceWave packaging inset; audience: riders.
- Placement preview: `assets/placement/icewave/verified-use-method.svg` — original EquineVital method artwork based on the current official LifeWave guide; it does not claim anatomical coordinates.

### Withdrawn product-use context library

Historical research record only. These photographs were rejected for the product-use campaign because the genuine LifeWave or AcuLife product was not part of the original photograph. They are no longer referenced by the product manifests or website, and their local optimized files were removed.

- `assets/images/product-use/licensed-context/horse-grooming-{720,1200}.webp` — Barbara Olsen, Pexels License. Source: https://www.pexels.com/photo/close-up-of-brushing-horse-7883343/. Original: https://images.pexels.com/photos/7883343/pexels-photo-7883343.jpeg. Intended use: everyday horse-care context paired with a separate approved AcuLife pack. Honest caption: “Context photograph — not an AcuLife application.”
- `assets/images/product-use/licensed-context/horse-hoof-care-{720,1200}.webp` — Barbara Olsen, Pexels License. Source: https://www.pexels.com/photo/woman-checking-horse-hoof-7882940/. Original: https://images.pexels.com/photos/7882940/pexels-photo-7882940.jpeg. Intended use: optional professional horse-care context; not product application.
- `assets/images/product-use/licensed-context/rider-neck-taping-{720,1200}.webp` — Danik Prihodko, Pexels License. Source: https://www.pexels.com/photo/person-making-taping-to-woman-s-neck-8219055/. Original: https://images.pexels.com/photos/8219055/pexels-photo-8219055.jpeg. Intended use: wearable/taping context paired with a separate approved IceWave pack. Honest caption: “Context photograph — shown tape is not LifeWave.”
- `assets/images/product-use/licensed-context/rider-back-taping-{720,1200}.webp` — Antoni Shkraba Studio, Pexels License. Source: https://www.pexels.com/photo/physiotherapist-sticking-kinesiology-tapes-on-mans-back-6076134/. Original: https://images.pexels.com/photos/6076134/pexels-photo-6076134.jpeg. Intended use: optional wearable/taping context; not LifeWave use.

All four photographs were downloaded and reviewed on 7 August 2026, then withdrawn and deleted after the stricter product-connected-image rule was adopted. The records above remain solely as an audit trail.
