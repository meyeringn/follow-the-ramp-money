# Accessibility statement

Follow the Ramp Money is built for Disabled people first. Our target is **WCAG 2.2 Level AA**.

## Target

- Works with screen readers, keyboard only, switch access, voice control and zoom up to 400%.
- Body text meets 4.5:1 contrast, and controls and large text meet 3:1. Color is never the only signal: step types and deadlines all have text labels.
- Main controls are at least 44px tall. Every link meets the 24px target minimum.
- Every chart has a text equivalent, and every status stamp is written out in words.
- Plain language and short sentences. Spanish throughout.
- No time limits, no motion that plays on its own, and `prefers-reduced-motion` is respected.
- The page prints cleanly, with source addresses written out.

## How it's tested

- **Automated, on every change:** axe-core checks the page in English and Spanish against WCAG 2.0, 2.1 and 2.2 A and AA rules at phone (375px) and desktop (1280px) widths. Any failure blocks the change. [See the latest results](https://github.com/meyeringn/follow-the-ramp-money/actions/workflows/accessibility.yml).
- **By hand, before release:** keyboard-only walkthrough, 200% zoom, 375px and 1280px widths, and the Spanish version.

Automated tools catch only some barriers. Disabled people still need to test, and we'd welcome your help.

## Known issues

| Issue | Who it affects | Plan |
|---|---|---|
| Not yet tested with a full screen reader session (NVDA, JAWS, VoiceOver, TalkBack) | Blind and low-vision users | Recruit testers in early 2027 |
| Wide tables scroll sideways on small phones | People using zoom or small screens | The tables are keyboard-focusable; a stacked layout is planned |
| The ramp map's dots aren't individually reachable by keyboard or screen reader | Blind, low-vision and keyboard users | The map has a text summary, a district table and a CSV of every intersection |
| The downloadable CSV files are in English only | Spanish speakers | Column names are documented in the README |
| Official agency pages we link to may not be accessible | Everyone | We report barriers we find to those agencies |

## Report a barrier

[Open an access barrier report](https://github.com/meyeringn/follow-the-ramp-money/issues/new?template=access-barrier.yml), or email meyeringn@gmail.com with "Access barrier" in the subject. You don't need to know any technical words. Access barriers are fixed first.
