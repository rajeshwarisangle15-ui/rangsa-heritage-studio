# Mobile-only space optimization

## Goal
Make RangSa faster to scan and shorter to scroll on phones while leaving tablet and desktop presentation unchanged.

## Changes
- Convert the three homepage art-kit cards into a touch-friendly horizontal rail on phones, with each card wide enough to read and clear visual peeking of the next card.
- Keep the existing art-form interaction, but tighten its phone card width, image height, gaps, and surrounding space so all three forms are easier to browse.
- Compact repeated homepage content such as the journey, brand pillars, gifting categories, and footer links with phone-only grids or horizontal rails where readability permits.
- Reduce phone-only section padding, heading gaps, image heights, and excess empty space without removing or rewriting content.
- Apply the same compact art-kit presentation to the shop on phones while preserving existing product links, prices, descriptions, and behavior.
- Preserve all existing colors, typography, imagery, animation behavior, navigation, cart, account, search, checkout, and desktop/tablet classes.

## Technical details
- Scope changes below `640px`; retain current `sm:`, `md:`, and `lg:` behavior so tablet and desktop remain unchanged.
- Use stable-width horizontal snap rails with hidden scrollbars for content that would otherwise create long stacks.
- Keep buttons and links comfortably tappable and all text readable; avoid shrinking product copy into cramped three-column cards.
- Check 375px, 390px, and 430px widths for horizontal page overflow, clipped text, overlaps, broken images, and touch interactions.
- Verify the homepage, shop, and all three product pages, then confirm the project build remains healthy.
