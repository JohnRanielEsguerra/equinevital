# EquineVital visual asset and section audit (temporary working document)

Audit date: 2026-08-07. Values describe the effective architecture before this task's implementation pass. Global `.section` is `clamp(4.5rem,8vw,7.5rem)` with later mobile compaction; main container is 1180px, with several justified 1240–1320px visual exceptions.

## Homepage

| Section | Purpose / type | Surface | Spacing / width | Layout / imagery / CTA | Similarity and mobile finding |
|---|---|---|---|---|---|
| Hero | Emotional introduction / image-led | Full-bleed image, dark overlay | Feature height; 1180px copy | Carousel, editorial copy, primary/secondary CTA | Distinct. Mobile composition exists; locked. |
| Practical wellness intro | Define EquineVital / editorial | White | Compact 48–64px; 880px reading width | Centered copy, no card/image | Now distinct from hero and gallery, but centered treatment repeats elsewhere. Mobile left-aligns. |
| See Everyday Use | Explain physical context / image-led | Warm cream | Feature 64–96px; 1240px | 63/37 mosaic, product-pack insets, three CTAs | Structurally distinct, but two main photos are generic context rather than product use. Mobile stacks 4:3 tiles. |
| Featured products | Fast starting point / product | Warm cream | Standard/feature; 1180px | Two large rounded product panels | Cream directly follows cream; visual boundary is weak. Tablet/mobile stack. |
| Who We Work With | Audience orientation / image-led grid | White | Global feature spacing; 1180px | Ten photographic cards | Heavy card-grid repetition begins; generic photography is valid context. Mobile 1–2 columns. |
| Investment | Emotional rationale / editorial-photo | Cream | Global feature spacing; 1180px | Split copy + four-image collage | Cream returns appropriately, but another rounded-photo composition follows audience cards. |
| Challenges | Use cases / editorial cards | White | Global feature spacing; 1180px | Four bordered cards | Repeats cards immediately after photo-card sections; candidate for editorial rows. |
| Why EquineVital | Value proposition / dark editorial | Deep forest | 72–112px; 1280px | Four translucent cards | Strong contrast, but another 2x2 card grid. Mobile cards remain substantial. |
| Product catalogue + finder | Selection / product + tool | White | Global feature spacing; 1180px | Dark compact finder plus locked product-card grids | Purposefully dense; product cards locked. Surface blends into following white areas unless separated. |
| Horse routine guidance | Routine education / tool | Cream | Global standard; 1180px | Tabs/panels | Valid surface shift. Mobile chips/tool content stack. |
| Videos | Education / media | White/neutral | Standard; 1180px | Video cards/modal CTA | Another card/list system, but media type makes it distinct. |
| Placement | Technical guidance / tool | Deep forest | Feature; 1180px | Product rail + image-first detail | Distinct and appropriately technical. Existing helper is compact. Mobile rail scrolls. |
| Riders | Product orientation / editorial bridge | White | Global section | Concise rider entry | Weak standalone identity and adjacent white risk. |
| Resources | Education / card grid | Cream | Global section | Three resource cards | Repeats rounded cards; surface change helps but layout does not. |
| Partnership | Conversion / image-led split | Background photo + forest overlay | Feature; 1180px | Editorial split/panel, two CTAs | Distinct; no surface issue. |
| Science | Evidence / science tool | Deep forest | 72–88px; 1180px | Topic imagery + searchable research rows | Purposeful dark density; separated from partner image/dark but still consecutive dark impression. |
| Testimonials | Social proof / photo-story | Cream-to-sage gradient | Compact 32–64px; 1240px | Large featured story carousel | Distinct layout. Generic portraits are disclosed context. |
| FAQ | FAQ/tool | Cream-to-white | Global/compact; 920px results | Search, chips, limited accordion | Appropriate reading width; follows light testimonial surface and can visually blend. |
| Momentum CTA | CTA | Cream | Standard; 840px | Centered copy + actions | Light-on-light repetition with FAQ; visually generic. |
| Contact | Conversion/form | White | Global; 1180px | Two-column contact channels + form | Functionally distinct but same pale run continues. Mobile form stacks. |
| Footer | Navigation | Very dark forest | Compact | Multi-column links | Distinct and locked. |

## Professional Partner page

| Section | Purpose / type | Surface | Spacing / width | Layout / imagery / CTA | Similarity and mobile finding |
|---|---|---|---|---|---|
| Partner hero | Emotional introduction / image-led | Stable image + forest overlay | Feature | Editorial hero CTA | Distinct and locked identity. |
| Why partner | Benefits / editorial-card | White | Global; 1180px | Editorial heading + three cards | Starts repeated rounded-card language. |
| Who it is for | Audience / image split | Light/neutral | Global; 1180px | Photograph + chips | Distinct split; generic imagery is valid context. |
| Five-step journey | Process / timeline | White | Global; 1180px | Horizontal/vertical step progression | Appropriate unique type; mobile vertical behavior exists. |
| What happens next | Detail / accordion | Cream | Global; 1180px | Four details panels | Good functional variation, though cream/white alternation is predictable. |
| Community/support | Trust / image-led editorial | White | Global; 1180px | Copy + portrait + three cards | Mixes image and cards; repeats three-card support language. |
| Tools | Navigation/tool | Light neutral | Global; 1180px | Text header + link rows | Distinct tool pattern. |
| Compensation | Education / card grid | White | Global; 1180px | Four cards + official document | Another 2x2 card system; high similarity to earlier benefits. |
| Success | Outcomes / card grid | Cream | Global; 1180px | Six cards | Strongest repeated-card problem; follows compensation grid. |
| Responsibilities | Disclosure / editorial split | White | Global; 1180px | Responsibility list + disclosure panel | Desktop 2-column; mobile compact stack already repaired. Distinct enough. |
| Fit check | Qualification / editorial checklist | Light/neutral | Global; reading width | List + CTA | Avoids cards and is suitably scannable. |
| Final CTA | Conversion / dark/image | Deep forest | Feature | Centered CTA pair | Distinct but centered CTA treatment echoes homepage momentum block. |
| Footer | Navigation | Very dark forest | Compact | Multi-column links | Locked. |

## Repetition findings before implementation

- Homepage early sequence: Everyday Use cream immediately followed by Featured Products cream.
- Homepage mid-page: Audience photo cards → Investment collage → Challenges cards → Why cards creates four consecutive card-based experiences despite surface alternation.
- Homepage late sequence: Testimonials light → FAQ light → Momentum cream → Contact white creates a long pale run.
- Partner page: Why Partner cards, Community support cards, Compensation cards, and Success cards overuse rounded panels; Compensation → Success is especially repetitive.
- The global section padding tier is still inherited by too many secondary sections; compact, standard and feature tiers are not explicit semantic classes.
- Main content generally uses 1180px; intentional visual exceptions use 1240–1320px. Reading sections vary from 760–900px, with the Everyday Use heading previously wider than a normal reading block.
- Generic horse/rider images are duplicated across science, testimonials, partner context and the earlier campaign mosaic. Generic photos are acceptable only when labelled as context.

## Asset-policy findings before implementation

- All active products have official local pack artwork.
- Several products have original EquineVital method diagrams, explicitly not anatomical coordinate maps.
- Current official LifeWave placement pages, PDFs and videos are sources, but their public availability does not establish permission for extracting and republishing stills locally.
- Pexels assets are approved for context only; they cannot be relabelled as AcuLife or LifeWave application.
- Required implementation gate: actual-use local media may only be wired when an explicit licence/permission covers local republication; otherwise retain an official embed/link or record `permission unclear`.
