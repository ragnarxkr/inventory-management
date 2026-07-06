# Coin/Object Pile Estimation Playbook (MrBeast Penny Room, July 2026)

Lessons from estimating the penny count in MrBeast's glass-room contest
(posted July 4, 2026; answer: **6,970,000 pennies = $69,700**).

## What happened

- Photo analysis of the glass room: measured coin faces against the glass
  (penny = 19.05 mm ≈ 13–15 px → ~0.73 px/mm at the glass plane), giving a
  directly verifiable pile depth of **~13 cm at the walls**.
- Room footprint reconstructed from furniture scale objects: ~6.4 m × 6.8 m ≈ 43.5 m².
- Packing: penny volume 0.4335 cm³, randomly poured coins pack at ~56% →
  0.774 cm³ effective per coin.
- My estimate: 19 cm mean depth → ~10.7M. **Actual: 6.97M → mean depth 12.4 cm,
  almost exactly the wall measurement.**

## Lessons for next time

1. **Trust the verifiable measurement.** The coin cross-section at the glass was
   the true average depth. Do not inflate for interior mounds — they are camera
   dressing. If anything, assume the unseen interior is *shallower* than the edges.
2. **The count is chosen for the meme, not the accounting.** 6,970,000 packs the
   "69" and "6-7" jokes into one figure. Think like a 13-year-old, not an actuary —
   round dollar amounts ($100K) lost to the joke number ($69,700).
3. **Logistics still constrain it.** Pennies ship in $25 bank boxes of 2,500, so
   the true count is a multiple of 2,500 (6,970,000 = 2,788 boxes exactly).
   The team almost certainly picked the funny dollar figure first, then filled to match.
4. **Read the official rules for hidden qualifiers.** The reply had to include
   **#Promotion** (buried in a PDF) — ~121K replies, nearly all disqualified.
   The real competition pool is tiny; an early, rule-compliant, well-reasoned
   guess wins (closest guess + earliest timestamp as fallback).
5. **Method that worked:** super-zoom crops with pixel gridlines → coin-diameter
   scale ruler → depth cross-section at transparent boundaries → footprint from
   known-size furniture via pinhole model → volume × packing density.

## Quick formula

N ≈ (floor area m² × mean depth m × 10⁶) / 0.774   [pennies]
Weight ≈ N × 2.5 g. Value = N / 100 dollars.
