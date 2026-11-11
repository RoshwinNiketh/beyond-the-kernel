---
name: Beyond the Kernel — frontend trial
description: A task-first Operating Systems activity portal.
colors:
  primary: "#175cd3"
  ink: "#182733"
  muted: "#526270"
  background: "#f6f7f9"
  surface: "#ffffff"
  raised: "#e9edf2"
  supporting: "#e9f2f0"
  selected: "#eaf1fd"
  line: "#d8dfe6"
  input-line: "#83919e"
  error: "#a32c23"
  error-background: "#fff0ee"
  success: "#17654e"
  success-background: "#e8f4ee"
typography:
  display:
    fontFamily: "General Sans, Arial, sans-serif"
    fontSize: "clamp(56px, 6.5vw, 88px)"
    fontWeight: 500
    lineHeight: 1.04
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "General Sans, Arial, sans-serif"
    fontSize: "clamp(28px, 3.2vw, 42px)"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.035em"
  body:
    fontFamily: "General Sans, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "General Sans, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 500
rounded:
  control: "7px"
  panel: "14px"
spacing:
  small: "8px"
  medium: "16px"
  large: "24px"
  panel: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
    padding: "12px 20px"
  button-secondary:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px 20px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px 14px"
---

## Overview

**Creative North Star: "A clear route into the activity."**

This describes the implemented trial on `trial/impeccable-redesign`, replacing
the previous monument-style layout. The user requested visual freedom governed
by technical quality. These are observed implementation choices, not permanent
brand restrictions.

The home page distinguishes team participation from individual case studies.
Shared navigation, forms, topic tables, and feedback make each task recognizable.
Keep product facts and API behavior independent of presentation.

## Colors

Slate ink and a cool light background support extended reading and form entry.
Blue identifies actions and selected states. Pale teal groups instructions and
selection status. Error and success treatments combine color with written feedback.
Color values originate in `src/app/event.css`; the stylesheet is the runtime source.

## Typography

General Sans is self-hosted in 400, 500, and 700 weights. Body text uses 16px
and 1.6 line height; supporting text uses 12–15px. Inputs use 16px.
The home title reaches 88px; inner-page titles reach 62px. Section headings
use 28–42px; component titles use 20–30px. Tabular data uses tabular numerals.

## Layout

Main containers cap at 1328px including fluid 20–64px gutters. Desktop home
pairs the introduction with the activity paths; forms precede supporting briefs
both visually and in source order. Section spacing is 72px, reducing to 52px.

At 1050px form fields simplify. At 800px the header becomes an inline disclosure
and major layouts stack. At 540px identity fields become single-column and key
actions fill their container. Case-study tables keep full text in a focusable
horizontal scrolling region; the page itself should not scroll horizontally.

## Elevation & Depth

There are no resting shadows. Background tone, whitespace, and restrained borders
separate sections. The photograph uses a dark scrim for text contrast.

## Shapes

Controls have 7px corners, primary panels 14px, and smaller groups 10–12px.
Inputs have visible 1px borders. The stack mark and favicon use matching SVG geometry.

## Components

- Buttons: at least 48px high; navigation, filters, and menu controls at least 44px.
  Primary hover is #1049ad; disabled controls communicate their state.
- Forms: explicit labels, 48px inputs, visible focus, contextual privacy information,
  and written errors. Member controls retain the one-to-five member constraint.
- Focus: a 3px blue outline offset by 4px; text fields use a 2px outline.
- Navigation: the current route is indicated with aria-current. The mobile menu
  announces expansion; Escape closes it and returns focus to its trigger.
- Topics: semantic tables, category buttons with aria-pressed, search, and manual
  count refresh. Full and unavailable counts remain explicit.
- Case studies: sortable headings expose aria-sort. Successful registration,
  conflicts, stale data, failed refreshes, and empty searches retain distinct messages.
- Allocator: a labelled range with page-valuetext, strategy controls, frame labels,
  and live written results. It does not register teams or reserve topics.
- Motion: a short home-title arrival and allocation feedback; reduced motion disables
  animation, transitions, and smooth scrolling. Content is visible before JavaScript.

## Do's and Don'ts

- Do preserve existing routes, content facts, validation, privacy text, and API contracts.
- Do check contrast, keyboard focus, narrow layouts, and real error/success states.
- Do label local demo data and keep event status driven by actual configuration.
- Don't use color as the only signal for availability, selection, or validation.
- Don't invent event dates, capacity, registrations, or activity claims.
- Don't treat this trial's visual choices as newly approved permanent brand constraints.

Existing archival assets and their licenses remain in `assets/credits.json` and
the footer's photography disclosure. Photographs depict computing-history objects,
not this class event; no new external or generated assets were introduced.
