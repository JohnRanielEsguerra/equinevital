(function () {
  "use strict";

  const sourceArchive = "https://aculifenow.com/testimonials";
  const sourceNews = "https://aculifenow.com/aculife-news";
  const sourceBrochure = "https://secure.lifewave.com/pdfs/marketing/ALB-EN_L-359-01.pdf";
  const sourceCatalogue = "https://secure.lifewave.com/pdfs/marketing/PROD-CAT-EN_R02.pdf";
  const images = {
    featured: ["assets/investment/competition-partnership.webp", 1400, 975, "Representative image of a competition rider walking beside a horse; this is not a portrait of the named individual."],
    rider: ["assets/audiences/dressage.webp", 1400, 934, "Representative image of a horse and rider in an arena; this is not a portrait of the named individual."],
    rodeo: ["assets/audiences/eventing.webp", 1400, 933, "Representative image of a horse and rider in competition; this is not a portrait of the named individual."],
    trainer: ["assets/audiences/riding-schools.webp", 1400, 933, "Representative image of a riding instructor and mounted student; this is not a portrait of the named individual."],
    veterinarian: ["assets/audiences/veterinary.webp", 1400, 2100, "Representative image of an equine professional examining a horse; this is not a portrait of the named individual."],
    owner: ["assets/investment/horse-owner-bond.webp", 1400, 933, "Representative image of an owner sharing a quiet moment with a horse; this is not a portrait of the named individual."],
    stable: ["assets/investment/stable-connection.webp", 1400, 1867, "Representative image of an owner greeting a horse in a stable; this is not a portrait of the named individual."]
  };

  window.equineExperiences = [
    {
      id: "martha-josey", featured: true, name: "Martha Josey", profession: "WPRA, AQHA & NBHA World Champion", country: "United States", discipline: "Barrel racing and horsemanship", categories: ["champions", "riders", "trainers", "performance"],
      summary: "In a LifeWave-hosted account, Martha Josey described incorporating patches into the Josey Ranch programme after observing calmer behaviour in horses during handling. The ranch subsequently trained staff to include the products within its broader horse-care and clinic routines. This is a personal, manufacturer-hosted experience—not scientific evidence.",
      products: ["AcuLife", "LifeWave patches"], sourceUrl: sourceArchive, sourceLabel: "Manufacturer-hosted testimonial archive", image: images.featured
    },
    {
      id: "re-josey", name: "R. E. Josey", profession: "Three-time AQHA World Champion Calf Roper", country: "United States", discipline: "Calf roping and horsemanship", categories: ["champions", "riders", "trainers", "performance"],
      summary: "R. E. Josey appears with Martha Josey in LifeWave’s public AcuLife archive, where they describe bringing patch use into routines at Josey Ranch and training their staff. The account reflects their own ranch experience and does not establish that other horses or programmes will respond similarly.",
      products: ["AcuLife", "LifeWave patches"], sourceUrl: sourceArchive, sourceLabel: "Manufacturer-hosted testimonial archive", image: images.rodeo
    },
    {
      id: "joe-beaver", name: "Joe Beaver", profession: "Eight-time World Champion Roper", country: "United States", discipline: "Tie-down and team roping", categories: ["champions", "riders", "performance"],
      summary: "LifeWave’s AcuLife news archive identifies Joe Beaver as an AcuLife endorser and horse user. Its accompanying material reports that he observed positive results in and outside competition. This is an endorsement published by the manufacturer and should be read as personal experience rather than independently verified evidence.",
      products: ["AcuLife"], sourceUrl: sourceNews, sourceLabel: "Manufacturer-hosted endorsement page", image: images.rodeo
    },
    {
      id: "roy-cooper", name: "Roy Cooper", profession: "Eight-time World Champion Cowboy", country: "Country not stated by source", discipline: "Steer, calf and team roping", categories: ["champions", "riders", "performance"],
      summary: "A LifeWave-hosted announcement identifies Roy Cooper as an AcuLife endorser who incorporated the product with his horses. The page focuses on his rodeo background and endorsement relationship; it does not provide controlled evidence or establish that the experience applies to other horses.",
      products: ["AcuLife"], sourceUrl: sourceNews, sourceLabel: "Manufacturer-hosted endorsement page", image: images.rodeo
    },
    {
      id: "michele-mcleod", name: "Michele McLeod", profession: "WPRA Barrel Racer", country: "Country not stated by source", discipline: "Barrel racing", categories: ["riders", "performance"],
      summary: "The AcuLife testimonial archive identifies Michele McLeod as a LifeWave representative who had used AcuLife with her horses since 2013. The source provides competition background but no detailed first-person account, so this card records public product use without attributing specific outcomes to the patches.",
      products: ["AcuLife"], sourceUrl: sourceArchive, sourceLabel: "Manufacturer-hosted profile", image: images.rider
    },
    {
      id: "valentina-remold", name: "Valentina Remold", profession: "Champion Dressage Rider", country: "Italy", discipline: "Dressage", categories: ["champions", "riders", "performance"],
      summary: "In LifeWave’s product catalogue, Valentina Remold described AcuLife as an easy, non-invasive part of her stable routine and reported continuing to use it after nearly a year. Her comments are a personal testimonial presented in manufacturer material, not a controlled comparison or guarantee.",
      products: ["AcuLife"], sourceUrl: sourceCatalogue, sourceLabel: "Official LifeWave product catalogue", image: images.rider
    },
    {
      id: "carol-jones", name: "Carol Jones", profession: "Horse Trainer", country: "United States", discipline: "Appaloosa and Western Pleasure", categories: ["trainers", "owners", "performance"],
      summary: "Carol Jones described integrating AcuLife into her established training and showing programme at American Acres Training Center. The manufacturer-hosted archive says she was encouraged by what she observed with her horses. Her account represents trainer experience and is not a scientific evaluation.",
      products: ["AcuLife"], sourceUrl: sourceArchive, sourceLabel: "Manufacturer-hosted testimonial archive", image: images.trainer
    },
    {
      id: "cory-kidd", name: "Cory Kidd", profession: "2010 IPRA Team Roping Champion", country: "Country not stated by source", discipline: "Team roping", categories: ["champions", "riders", "performance"],
      summary: "Cory Kidd told LifeWave’s testimonial archive that he incorporated its patch technology while travelling and competing with one primary horse. He associated the routine with keeping the horse comfortable on the road. This is his personal observation and does not demonstrate a general treatment effect.",
      products: ["LifeWave patches"], sourceUrl: sourceArchive, sourceLabel: "Manufacturer-hosted testimonial archive", image: images.rodeo
    },
    {
      id: "hilton-nelson", name: "Hilton Nelson", profession: "Triple NNN Ranch Owner", country: "United States", discipline: "Performance horses and ranch management", categories: ["trainers", "owners", "performance"],
      summary: "Hilton Nelson’s manufacturer-hosted account says AcuLife had been part of his horse routines since 2010. He described observing relaxation after applying patches to selected points. The statement reflects ranch experience and a distributor relationship; it is not independent research or a promise of comparable outcomes.",
      products: ["AcuLife"], sourceUrl: sourceArchive, sourceLabel: "Manufacturer-hosted distributor testimonial", image: images.stable
    },
    {
      id: "linda-tellington-jones", name: "Linda Tellington-Jones", profession: "Horsewoman, Author & Creator of TTouch", country: "Country not stated by source", discipline: "Horse training and TTouch", categories: ["trainers", "owners"],
      summary: "Linda Tellington-Jones described LifeWave products as one element within the broader care routines used with animals in her work. Her account discusses personal observations, including older horses, and appears in manufacturer material that also identifies her as a distributor. It should not be interpreted as clinical evidence.",
      products: ["AcuLife", "LifeWave patches"], sourceUrl: sourceArchive, sourceLabel: "Manufacturer-hosted distributor testimonial", image: images.trainer
    },
    {
      id: "courtney-shumpert", name: "Courtney Shumpert, DVM", profession: "Veterinarian & Competitive Horse Owner", country: "United States", discipline: "Equine veterinary practice", categories: ["veterinarians", "owners", "performance"],
      summary: "Courtney Shumpert described using and recommending AcuLife within her own veterinary and competitive-horse experience while explicitly noting that patches do not diagnose, treat or cure disease. Her statement is hosted by LifeWave and identifies her as a distributor, so it remains personal professional opinion rather than independent evidence.",
      products: ["AcuLife", "LifeWave patches"], sourceUrl: sourceArchive, sourceLabel: "Manufacturer-hosted veterinarian testimonial", image: images.veterinarian
    },
    {
      id: "kirk-shumpert", name: "Kirk Shumpert, DVM", profession: "Veterinarian", country: "United States", discipline: "Equine veterinary practice", categories: ["veterinarians", "performance"],
      summary: "Kirk Shumpert’s LifeWave-hosted account describes initial scepticism followed by observations after his wife used patches with barrel horses. He also stated that patches do not treat or cure conditions and are not a substitute for veterinary care. The account is experiential, not a controlled clinical finding.",
      products: ["LifeWave patches"], sourceUrl: sourceArchive, sourceLabel: "Manufacturer-hosted veterinarian testimonial", image: images.veterinarian
    },
    {
      id: "lauren-derock", name: "Lauren DeRock, DVM", profession: "Equine Veterinarian", country: "United States", discipline: "Equine acupuncture and chiropractic", categories: ["veterinarians", "trainers"],
      summary: "Lauren DeRock described incorporating LifeWave patches into an equine acupuncture and chiropractic practice after first trying them with an older horse. She also participated in product-specific reports presented separately in this site’s research library. Her testimonial and research involvement should not be mistaken for independent confirmation.",
      products: ["AcuLife", "IceWave", "LifeWave patches"], sourceUrl: sourceArchive, sourceLabel: "Manufacturer-hosted veterinarian testimonial", image: images.veterinarian
    },
    {
      id: "kaley-bass", name: "Kaley Bass", profession: "Barrel Racer & NFR Competitor", country: "Country not stated by source", discipline: "Barrel racing", categories: ["riders", "performance"],
      summary: "An official LifeWave AcuLife brochure reports that Kaley Bass used AcuLife with her horse during the 2012 NFR. The brochure links that use with competition results but does not provide a first-person account or establish causation, so this card records manufacturer-reported use only.",
      products: ["AcuLife"], sourceUrl: sourceBrochure, sourceLabel: "Official LifeWave brochure; manufacturer-reported use", image: images.rider
    },
    {
      id: "michelle-porch", name: "Michelle Porch", profession: "Barrel Racer", country: "United States", discipline: "Barrel racing", categories: ["riders", "owners", "performance"],
      summary: "Michelle Porch described making AcuLife part of her competition routine with her horses after years in barrel racing. Her account, published in LifeWave’s archive, emphasises convenience at shows and rodeos. It also identifies her as a distributor and should be understood as a personal commercial testimonial.",
      products: ["AcuLife"], sourceUrl: sourceArchive, sourceLabel: "Manufacturer-hosted distributor testimonial", image: images.rider
    },
    {
      id: "annette-reese", name: "Annette Reese", profession: "Horse Owner & Barrel Racer", country: "Country not stated by source", discipline: "Barrel racing", categories: ["riders", "owners", "performance"],
      summary: "Annette Reese shared a detailed account about using LifeWave patches with her mare during barrel-racing events and described positive changes she observed across several runs. Her story is presented in LifeWave’s testimonial archive; competition results reported alongside use do not demonstrate that the product caused those results.",
      products: ["LifeWave patches"], sourceUrl: sourceArchive, sourceLabel: "Manufacturer-hosted testimonial archive", image: images.owner
    },
    {
      id: "phillip-kelce", name: "Phillip Kelce", profession: "Team Roper & PK Ranch Owner", country: "Country not stated by source", discipline: "Team roping and ranch ownership", categories: ["riders", "owners", "performance"],
      summary: "Phillip Kelce’s account describes moving from scepticism to using AcuLife after observing patch demonstrations involving people and horses. Because the story is hosted by LifeWave and includes personal health statements, EquineVital summarises only his decision to incorporate the product—not the stronger outcome claims.",
      products: ["AcuLife"], sourceUrl: sourceArchive, sourceLabel: "Manufacturer-hosted testimonial archive", image: images.stable
    },
    {
      id: "january-elrod", name: "January Elrod", profession: "Barrel Racer & Horse Owner", country: "United States", discipline: "Barrel racing", categories: ["riders", "owners", "performance"],
      summary: "January Elrod described using LifeWave patches with her barrel horses and as part of family routines after seeking non-invasive options. Her manufacturer-hosted story includes competition observations and a distributor connection. It reflects her personal experience and does not show that patches produced the reported competition outcome.",
      products: ["LifeWave patches"], sourceUrl: sourceArchive, sourceLabel: "Manufacturer-hosted distributor testimonial", image: images.owner
    },
    {
      id: "kelly-carrington", name: "Kelly Carrington", profession: "Horse Owner & Competitor", country: "Country not stated by source", discipline: "Equine competition", categories: ["riders", "owners", "performance"],
      summary: "Kelly Carrington told LifeWave’s testimonial archive that patches had become part of her horses’ routines and that she perceived them as more comfortable. She also mentioned competition placings. These observations are personal, and the source does not establish that product use caused performance or wellbeing changes.",
      products: ["LifeWave patches"], sourceUrl: sourceArchive, sourceLabel: "Manufacturer-hosted testimonial archive", image: images.owner
    },
    {
      id: "pricilla-hubbard", name: "Pricilla Hubbard", profession: "Horse Owner & Competitor", country: "Country not stated by source", discipline: "Equine competition", categories: ["riders", "owners", "performance"],
      summary: "The AcuLife archive attributes a brief personal statement to Pricilla Hubbard, who believed LifeWave patches contributed to how her horse felt during competition. The public source provides little additional context, so this summary does not infer a discipline, mechanism or causal performance benefit beyond her stated belief.",
      products: ["LifeWave patches"], sourceUrl: sourceArchive, sourceLabel: "Manufacturer-hosted testimonial archive", image: images.owner
    },
    {
      id: "karsyn-daniels", name: "Karsyn Daniels", profession: "Barrel Racer", country: "United States", discipline: "Barrel racing", categories: ["champions", "riders", "performance"],
      summary: "LifeWave’s public AcuLife archive identifies Karsyn Daniels as having used AcuLife with horses beginning in 2014 and lists her youth barrel-racing achievements. It does not include a first-person product account or connect those achievements causally to AcuLife, so this card records public use only.",
      products: ["AcuLife"], sourceUrl: sourceArchive, sourceLabel: "Manufacturer-hosted profile; no first-person account", image: images.rider
    }
  ];

  const featuredOrder = ["martha-josey", "re-josey", "joe-beaver", "roy-cooper", "linda-tellington-jones", "valentina-remold", "courtney-shumpert", "kirk-shumpert"];
  const excluded = new Set(["michele-mcleod", "kaley-bass", "karsyn-daniels"]);
  const expandedFeaturedSummaries = {
    "martha-josey": "In a LifeWave-hosted account, Martha Josey described incorporating patches into the Josey Ranch programme after observing calmer behaviour in horses during handling. The ranch subsequently trained staff to include the products within its broader horse-care and clinic routines. This is a personal experience published by the manufacturer, not a controlled comparison. It does not establish that other horses, riders or programmes will have similar experiences.",
    "re-josey": "R. E. Josey appears with Martha Josey in LifeWave’s public AcuLife archive, where they discuss bringing patch use into routines at Josey Ranch and training staff around that programme. The attributed account reflects their experience managing horses at the ranch. It is manufacturer-hosted testimonial material rather than independent research, and it does not demonstrate that the same observations will apply elsewhere.",
    "joe-beaver": "LifeWave’s AcuLife news archive identifies Joe Beaver as an AcuLife endorser and user with horses. The accompanying manufacturer material says he observed positive results in and outside competition. This summary records that publicly attributed endorsement without repeating its stronger promotional wording. It remains a personal experience published by the manufacturer and should not be interpreted as controlled evidence or a prediction of performance.",
    "roy-cooper": "A LifeWave-hosted announcement identifies Roy Cooper as an AcuLife endorser who incorporated the product with his horses. The source centres on his rodeo credentials and endorsement relationship, with a separate official brochure carrying his attributed comments. This is manufacturer-published promotional material rather than an independent evaluation. EquineVital does not infer that product use caused competition or horse-wellness outcomes.",
    "linda-tellington-jones": "Linda Tellington-Jones described LifeWave products as one element within broader animal-care routines used in her work. Her manufacturer-hosted account discusses personal observations involving horses, including older animals, and identifies her as a LifeWave distributor. The summary is deliberately narrower than the original promotional language. It represents individual professional experience, not clinical evidence or universal endorsement by horse trainers.",
    "valentina-remold": "In an official LifeWave product catalogue, Valentina Remold described AcuLife as an easy, non-invasive part of her stable routine and reported continuing to use it after nearly a year. Her account appears in manufacturer marketing material alongside her dressage credentials. It is a personal testimonial, not a controlled comparison, and no claim is made that product use produced competition results or predictable outcomes.",
    "courtney-shumpert": "Courtney Shumpert described using and recommending AcuLife within her veterinary and competitive-horse experience while explicitly noting that patches do not diagnose, treat or cure disease. Her statement is hosted by LifeWave and identifies her as a distributor. It should therefore be read as attributed personal professional opinion, not independent veterinary evidence, clinical guidance or a guarantee that other horses will respond similarly.",
    "kirk-shumpert": "Kirk Shumpert’s LifeWave-hosted account describes initial scepticism followed by personal observations after his wife used patches with barrel horses. He also stated that patches do not treat or cure conditions and are not a substitute for veterinary care. The archive attributes the comments to him as a veterinarian, but the account is testimonial material rather than a controlled clinical finding or general veterinary recommendation."
  };
  const approvedPortraits = {
    "roy-cooper": {
      imageUrl: "assets/images/testimonials/people/roy-cooper-400.webp",
      imageSrcSet: "assets/images/testimonials/people/roy-cooper-96.webp 96w, assets/images/testimonials/people/roy-cooper-160.webp 160w, assets/images/testimonials/people/roy-cooper-240.webp 240w, assets/images/testimonials/people/roy-cooper-400.webp 400w",
      imageAlt: "Portrait of Roy Cooper",
      imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Roy_Cooper,_age_21.jpg",
      imageCredit: "Unknown photographer, 1976 publicity photograph · Public domain via Wikimedia Commons",
      imageLicence: "Public domain in the United States; published in 1976 without copyright notice",
      imageVerified: true,
      photoIdentityVerified: true,
      photoReuseAuthorised: true
    }
  };
  const photos = {
    barrel: {
      src: "assets/images/testimonials/photos/barrel-racing.jpg",
      alt: "Barrel-racing horse and rider turning around a barrel at sunset",
      type: "representative-discipline-photo",
      credit: "Photo by Breno Cardoso via Pexels",
      source: "https://www.pexels.com/photo/horseback-rider-performing-barrel-racing-at-sunset-37201779/",
      license: "Pexels License",
      discipline: "Barrel Racing",
      isPersonSpecific: false, isRepresentative: true, genderBasis: "not-used", focalPosition: "55% 50%"
    },
    dressage: {
      src: "assets/images/testimonials/photos/dressage.jpg",
      alt: "Dressage horse and rider practising in an outdoor arena",
      type: "representative-discipline-photo",
      credit: "Photo by Mark Thomas via Pexels",
      source: "https://www.pexels.com/photo/equestrian-rider-in-outdoor-dressage-arena-31549461/",
      license: "Pexels License",
      discipline: "Dressage",
      isPersonSpecific: false, isRepresentative: true, genderBasis: "not-used", focalPosition: "48% 48%"
    },
    veterinary: {
      src: "assets/images/testimonials/photos/veterinary-care.jpg",
      alt: "Equine care professional examining a horse's lower leg",
      type: "representative-role-photo",
      credit: "Photo by Barbara Olsen via Pexels",
      source: "https://www.pexels.com/photo/a-person-holding-the-brown-horse-7882317/",
      license: "Pexels License",
      discipline: "Equine Veterinary Care",
      isPersonSpecific: false, isRepresentative: true, genderBasis: "not-used", focalPosition: "50% 62%"
    },
    rodeo: {
      src: "assets/images/testimonials/photos/rodeo.jpg",
      alt: "Horse and rider moving through a rodeo arena",
      type: "representative-discipline-photo",
      credit: "Photo by Jean Gc via Pexels",
      source: "https://www.pexels.com/photo/cowboy-riding-horse-at-rodeo-17147789/",
      license: "Pexels License",
      discipline: "Rodeo",
      isPersonSpecific: false, isRepresentative: true, genderBasis: "not-used", focalPosition: "52% 48%"
    },
    training: {
      src: "assets/images/testimonials/photos/horse-training.jpg",
      alt: "Trainer working with a horse in an indoor equestrian arena",
      type: "representative-role-photo",
      credit: "Photo by Calvin Seng via Pexels",
      source: "https://www.pexels.com/photo/indoor-horse-training-in-equestrian-arena-34301904/",
      license: "Pexels License",
      discipline: "Horse Training",
      isPersonSpecific: false, isRepresentative: true, genderBasis: "not-used", focalPosition: "50% 50%"
    },
    ranch: {
      src: "assets/images/testimonials/photos/ranch-care.jpg",
      alt: "Horse being cared for in a sunny outdoor ranch setting",
      type: "representative-equine-wellness-photo",
      credit: "Photo by RDNE Stock project via Pexels",
      source: "https://www.pexels.com/photo/a-woman-touching-the-horse-on-the-stable-8624642/",
      license: "Pexels License",
      discipline: "Horse Ownership and Ranch Care",
      isPersonSpecific: false, isRepresentative: true, genderBasis: "not-used", focalPosition: "52% 48%"
    },
    competition: {
      src: "assets/images/testimonials/photos/barrel-racing-sunset.jpg",
      alt: "Horse and distant rider competing in a sunset arena",
      type: "representative-discipline-photo",
      credit: "Photo by Breno Cardoso via Pexels",
      source: "https://www.pexels.com/photo/equestrian-rider-competes-in-sunset-barrel-racing-37201802/",
      license: "Pexels License",
      discipline: "Equine Competition",
      isPersonSpecific: false, isRepresentative: true, genderBasis: "not-used", focalPosition: "50% 50%"
    },
    owner: {
      src: "assets/images/testimonials/photos/owner-connection.jpg",
      alt: "Person gently touching a white horse in a rustic stable",
      type: "representative-equine-wellness-photo",
      credit: "Photo by Ayşenur via Pexels",
      source: "https://www.pexels.com/photo/horse-in-stable-petted-by-someone-10560152/",
      license: "Pexels License",
      discipline: "Horse Ownership",
      isPersonSpecific: false, isRepresentative: true, genderBasis: "not-used", focalPosition: "50% 42%"
    },
    recovery: {
      src: "assets/images/testimonials/photos/horse-wellness.jpg",
      alt: "Close-up of a hand gently touching a horse in a stable",
      type: "representative-equine-wellness-photo",
      credit: "Photo by Halise Nur Özcanlı via Pexels",
      source: "https://www.pexels.com/photo/close-up-of-horse-with-person-s-hand-in-stable-28644246/",
      license: "Pexels License",
      discipline: "Performance and Recovery",
      isPersonSpecific: false, isRepresentative: true, genderBasis: "not-used", focalPosition: "50% 48%"
    },
    stable: {
      src: "assets/images/testimonials/photos/stable-care.jpg",
      alt: "People caring for a horse together in a stable",
      type: "representative-role-photo",
      credit: "Photo by Tom Fisk via Pexels",
      source: "https://www.pexels.com/photo/people-with-a-horse-in-stables-13154677/",
      license: "Pexels License",
      discipline: "Stable and Horse Care",
      isPersonSpecific: false, isRepresentative: true, genderBasis: "not-used", focalPosition: "50% 48%"
    }
  };
  const artworkAssignment = {
    "martha-josey": photos.barrel,
    "re-josey": photos.rodeo,
    "joe-beaver": photos.competition,
    "valentina-remold": photos.dressage,
    "carol-jones": photos.training,
    "cory-kidd": photos.rodeo,
    "hilton-nelson": photos.stable,
    "linda-tellington-jones": photos.owner,
    "courtney-shumpert": photos.veterinary,
    "kirk-shumpert": photos.stable,
    "lauren-derock": photos.recovery,
    "michelle-porch": photos.barrel,
    "annette-reese": photos.owner,
    "phillip-kelce": photos.ranch,
    "january-elrod": photos.competition,
    "kelly-carrington": photos.recovery,
    "pricilla-hubbard": photos.training
  };

  window.equineExperiences = window.equineExperiences.map((item) => {
    const portrait = approvedPortraits[item.id];
    const imageBase = portrait ? {
      src: portrait.imageUrl,
      srcset: portrait.imageSrcSet,
      alt: portrait.imageAlt,
      type: "verified-author-photo",
      credit: portrait.imageCredit,
      source: portrait.imageSourceUrl,
      license: portrait.imageLicence,
      discipline: item.discipline,
      isPersonSpecific: true,
      isRepresentative: false,
      genderBasis: "not-used",
      focalPosition: "50% 45%"
    } : artworkAssignment[item.id] || photos.owner;
    const image = { ...imageBase, srcset: imageBase.srcset || `${imageBase.src} 1440w` };
    return {
    ...item,
    credentials: item.profession,
    originalSourceUrl: item.sourceUrl,
    image,
    imageUrl: image.src,
    imageSrcSet: image.srcset || "",
    imageAlt: image.alt,
    imageSourceUrl: image.source,
    imageCredit: image.credit,
    imageLicence: image.license,
    imageVerified: true,
    testimonialSourceVerified: !excluded.has(item.id),
    credentialsVerified: !excluded.has(item.id),
    photoIdentityVerified: portrait?.photoIdentityVerified || false,
    photoReuseAuthorised: portrait?.photoReuseAuthorised || false,
    verificationStatus: excluded.has(item.id) ? "EXCLUDED" : "APPROVED AND IMPLEMENTED",
    featured: featuredOrder.includes(item.id),
    featuredOrder: featuredOrder.indexOf(item.id),
    featuredSummary: expandedFeaturedSummaries[item.id] || item.summary
  };
  });
})();
