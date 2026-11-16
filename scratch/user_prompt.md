<USER_REQUEST>
# PROJECT: ZROBO — PREMIUM ROBOTICS LEARNING PLATFORM

Act as a world-class Senior Product Designer, Creative Director, UI/UX Architect, Motion Designer, and Senior Frontend Engineer.

You are redesigning my existing application, ZROBO (Robotics OS), into a premium, production-quality WEB APPLICATION.

I have already built an initial version using vibe coding. The current design includes a robotics-themed learning interface, chapter navigation, lesson progression nodes, locked lessons, progress indicators, a user profile, and bottom navigation.

The existing design is not polished enough. I want a substantial visual and experiential upgrade.

Your task is to inspect the existing codebase, understand the application's architecture and functionality, and transform the interface into an exceptional premium web experience.

Do not simply provide recommendations or a design proposal. IMPLEMENT THE REDESIGN IN THE EXISTING PROJECT.

==================================================
01. PRODUCT VISION
==================================================

Product name: ZROBO
Product identity: Robotics OS
Product category: Robotics education, interactive engineering learning, robotics simulation, and technical skill development.

ZROBO should feel like a sophisticated engineering operating system rather than an ordinary educational website.

The experience should combine:

- Premium engineering software.
- A futuristic robotics laboratory.
- An interactive technical learning environment.
- A sophisticated gamified progression system.
- A modern developer-tool interface.
- Cinematic, carefully controlled motion design.

The interface must communicate intelligence, precision, engineering excellence, technological sophistication, and progress.

The product should look credible enough that an engineering student, robotics enthusiast, university researcher, or technology professional would want to use it.

Avoid generic AI-generated SaaS aesthetics.

Avoid an interface that looks like a mobile application stretched across a desktop monitor.

Design the experience specifically for the web.

The final result should look like a carefully art-directed product from an elite digital product studio.

==================================================
02. VISUAL IDENTITY AND COLOR SYSTEM
==================================================

The primary palette MUST consist of:

- Graphite black.
- Deep charcoal.
- Slate gray.
- Cool gray.
- Pure white.
- Ice white.
- Electric blue.
- Cyan blue used sparingly for technical highlights.

Suggested palette:

Primary background: #080B10
Secondary background: #0D1118
Elevated surface: #131923
Secondary surface: #1A2230
Border: #293342
Muted border: #364252
Primary text: #F5F7FA
Secondary text: #A5AFBD
Muted text: #788597
Primary accent: #3B82F6
Bright accent: #60A5FA
Technical cyan: #22D3EE
Success: #34D399
Warning: #FBBF24
Error: #F87171

Use these values as a starting point, not as an excuse to apply the same gradient to everything.

Create a coherent design-token system with reusable CSS variables.

The visual hierarchy must be intentional.

Use:
- Large, bold typography for important headings.
- Compact technical labels for engineering metadata.
- Restrained borders.
- Carefully selected shadows.
- Subtle blue illumination.
- Sophisticated neutral surfaces.
- Generous whitespace where appropriate.
- High contrast between primary and secondary information.

The interface should be approximately 85–90% neutral colors, with blue and cyan serving as functional accents.

Do not use purple as a primary brand color.

Do not make every card glow.

Do not put neon outlines around every component.

Do not use excessive glassmorphism.

Do not use giant gradients as a substitute for good composition.

Avoid oversaturated colors, childish illustrations, generic dashboard templates, and excessive rounded rectangles.

Use a refined radius system. Large cards can have moderately rounded corners, while technical panels, controls, and buttons should have tighter geometry.

The result should feel expensive, precise, mature, and technologically advanced.

==================================================
03. CREATIVE DIRECTION
==================================================

Establish a distinctive visual language called:

"Precision Robotics Interface"

Combine:
- Industrial engineering.
- Modern operating systems.
- Robotics research laboratories.
- Minimalist technical graphics.
- Cinematic interactive environments.

Introduce subtle technical details where they improve the experience:

- Coordinate markers.
- Measurement ticks.
- Technical grid systems.
- Blueprint-style diagrams.
- Component identification labels.
- Engineering status indicators.
- Animated system telemetry.
- Fine connector lines.
- Small monospaced technical labels.
- Realistic 3D robotics components.
- Circuit-board patterns.
- Mechanical illustrations.

These details must support the interface rather than become decorative clutter.

Create a unique visual signature for ZROBO.

Use a consistent icon system and a consistent approach to technical illustrations.

Every screen should feel like part of the same product.

==================================================
04. FIRST: INSPECT THE EXISTING PROJECT
==================================================

Before changing code:

1. Inspect the project directory and identify the framework, entry points, routing, styling system, and installed dependencies.

2. Identify all existing pages, components, reusable UI elements, and navigation routes.

3. Understand the existing application functionality.

4. Identify which components are responsible for:
   - The main dashboard.
   - Chapter navigation.
   - Lesson progression.
   - Lesson content.
   - User authentication.
   - User profile.
   - Progress tracking.
   - Robotics laboratory.
   - 3D learning environment.
   - Tutor interface.
   - Study planning.

5. Determine which existing interactions and state-management mechanisms must be preserved.

6. Identify any current layout bugs, hardcoded mobile dimensions, oversized empty regions, inconsistent spacing, or desktop responsiveness problems.

7. Establish an implementation plan based on the actual codebase.

Then implement the redesign.

Do not rebuild the project from scratch merely because it is easier.

Do not replace functional components with static mockups.

Do not remove working features to simplify the redesign.

Preserve existing routes, data structures, authentication logic, and functionality wherever possible.

If a feature is not implemented yet, do not pretend that it works.

==================================================
05. RESPONSIVE WEB ARCHITECTURE
==================================================

The existing interface is too narrow and resembles a mobile app centered inside a desktop browser.

Fix this completely.

Build a responsive desktop-first web application while maintaining an excellent mobile experience.

DESKTOP:
- Use the available viewport intelligently.
- Establish a clear content hierarchy.
- Use a sophisticated application shell.
- Keep primary navigation easily accessible.
- Give the main learning content sufficient width.
- Avoid enormous unused side margins.
- Avoid unnecessarily narrow content columns.
- Use a centered max-width content area when appropriate.
- Create distinct layouts for dashboards, learning paths, lessons, and laboratories.

TABLET:
- Reorganize navigation and content density.
- Preserve readable typography.
- Prevent overlapping panels.

MOBILE:
- Use a purpose-built mobile layout.
- Provide touch-friendly controls.
- Simplify navigation without removing essential features.
- Preserve access to learning progress and lesson content.
- Avoid horizontal overflow.

Use responsive breakpoints and fluid layouts rather than hardcoded desktop dimensions.

Every major page must look intentionally designed at desktop, tablet, and mobile widths.

==================================================
06. GLOBAL APPLICATION SHELL
==================================================

Create a premium application shell with:

A. LEFT SIDEBAR

Design a refined navigation sidebar for the desktop experience.

Include the ZROBO identity and appropriate navigation items based on existing functionality.

Potential navigation:
- Overview.
- Learning Path.
- Laboratory.
- 3D Studio.
- AI Tutor.
- Study Planner.
- Achievements.
- Profile and Settings.

Only include routes that exist or can be implemented meaningfully.

The sidebar should:
- Have precise spacing.
- Use sophisticated line icons.
- Clearly identify the active page.
- Support collapsed and expanded states when practical.
- Animate state changes smoothly.
- Include subtle hover and active states.
- Avoid unnecessary visual noise.

B. TOP APPLICATION BAR

Include relevant elements such as:
- Current page or breadcrumb.
- Search.
- Learning streak.
- Experience points.
- Notifications, if implemented.
- User profile.
- Contextual actions.

Use the current application's existing rewards and progression data where available.

Do not display fake account data as if it were real.

C. MAIN CONTENT AREA

Give the content room to breathe.

Use consistent horizontal alignment, a coherent spacing scale, and clear section hierarchy.

D. OPTIONAL CONTEXT PANEL

On pages where it adds value, use a secondary panel for:
- Progress summaries.
- Current objectives.
- Related lessons.
- Upcoming activities.
- Contextual tools.

Do not force a third column onto every page.

E. GLOBAL TRANSITIONS

Page transitions should feel fluid, controlled, and fast.

Avoid animations that delay navigation.

The application shell must feel like one integrated operating system.

==================================================
07. REDESIGN THE EXISTING LEARNING PATH
==================================================

This is one of the most important screens.

My current interface contains a chapter header, lesson nodes connected vertically, locked lessons, and a chapter completion badge.

Preserve the recognizable learning-path concept, but redesign it into a premium interactive experience.

The current lesson sequence includes topics such as:

- Electricity Basics.
- Analog vs Digital Signals.
- Electronic Components.
- Breadboards & Wiring.
- Series & Parallel Circuits.
- Electrical Safety Basics.

Preserve the actual lesson data and progression logic.

Do not arbitrarily unlock lessons or mark incomplete lessons as completed.

NEW LEARNING-PATH EXPERIENCE:

1. Create a sophisticated chapter overview.

2. Display the chapter title, description, completion percentage, completed lessons, and total lessons.

3. Design the active lesson as the clear visual focal point.

4. Display locked lessons in a restrained, visually understandable manner.

5. Use precise connector lines between lessons.

6. Create distinct visual states for:
   - Available.
   - In progress.
   - Completed.
   - Locked.
   - Current selection.

7. Introduce elegant animated progress indicators.

8. Use small technical metadata where appropriate.

9. Add a polished lesson preview on hover or selection.

10. Provide a clear Start Lesson or Continue Learning action.

11. Add subtle motion to the active lesson node.

12. Animate progress only when actual progress changes.

13. Include chapter navigation that feels like switching between sections of an engineering curriculum.

14. Make the overall experience work beautifully on wide desktop displays.

Do not simply enlarge the existing vertical mobile path.

Consider a carefully designed horizontal progression, a responsive vertical journey, or a hybrid layout depending on which best fits the real content.

The learning path must remain intuitive.

==================================================
08. PREMIUM DASHBOARD
==================================================

Design a sophisticated dashboard that gives users a meaningful overview of their robotics education.

Possible sections:

- Welcome header.
- Continue Learning.
- Current learning objective.
- Overall progress.
- Current streak.
- Experience points.
- Weekly learning activity.
- Recommended next lesson.
- Recent achievements.
- Active robotics projects.
- Quick access to the laboratory.

Prioritize the most important action: continuing to learn.

Use a strong visual hierarchy rather than placing every statistic into an equal-sized card.

Create a visually compelling featured learning card with a relevant robotics illustration, technical schematic, or high-quality 3D visual.

If actual user data exists, display it.

If data is unavailable, use clearly identified empty states or sensible onboarding guidance.

Avoid meaningless fake statistics and fabricated activity histories.

The dashboard should feel like a premium personal engineering workspace.

==================================================
09. PREMIUM GRAPHICS AND VISUAL ASSETS
==================================================

I specifically want the website to have high-quality graphics.

Do not rely entirely on CSS gradients, emoji, generic stock illustrations, or random floating particles.

Use an intentional visual asset strategy.

Explore the following options:

- High-quality 3D robotics components.
- Mechanical assemblies.
- Circuit-board illustrations.
- Robot arm models.
- Technical blueprint graphics.
- Animated engineering schematics.
- Component diagrams.
- Three-dimensional learning objects.
- Carefully composed abstract technical visuals.

Use existing assets if the project already contains suitable ones.

Where appropriate, use lightweight SVG illustrations or original CSS graphics.

If the project supports Three.js or React Three Fiber, evaluate whether a real 3D visual would materially improve the experience before adding it.

For example:
- A sophisticated robot arm or mechanical assembly on the dashboard.
- An interactive circuit illustration in the electronics curriculum.
- A 3D component viewer in the laboratory.
- Animated electrical current paths in a circuit diagram.

Prefer real, purposeful visuals over decorative noise.

Do not add a large 3D scene to every page.

Do not install heavy rendering libraries unnecessarily.

If a premium visual requires a new dependency, first assess its bundle size, performance cost, compatibility, and actual value.

All important visuals must degrade gracefully when WebGL is unavailable.

Use suitable fallbacks for loading, errors, and unsupported devices.

The overall art direction should be recognizable even when animations are disabled.

==================================================
10. MOTION DESIGN SYSTEM
==================================================

Motion is essential to this redesign.

However, I want sophisticated product motion, not random animations.

Create a consistent motion system with reusable timing, easing, and transition conventions.

Use CSS transitions and keyframes for lightweight interactions.

Use Framer Motion or Motion for React only if compatible with the existing framework and genuinely useful.

Suggested motion principles:

- Fast interface feedback.
- Smooth spatial transitions.
- Restrained overshoot.
- Subtle depth.
- Natural easing.
- Clear cause and effect.
- No unnecessary movement.

Suggested timing:
- Button feedback: 120–180 ms.
- Hover transitions: 160–240 ms.
- Small panel transitions: 200–320 ms.
- Page and section transitions: 250–450 ms.
- Larger visual reveals: 400–700 ms.

Adjust these values according to the actual interaction.

IMPLEMENT THE FOLLOWING:

A. BUTTON MOTION
- Subtle elevation on hover.
- Refined color transitions.
- Gentle press feedback.
- Optional restrained blue illumination for primary actions.
- Loading indicators where needed.
- Clearly visible focus states.

B. CARD MOTION
- Small, controlled elevation.
- Subtle border changes.
- Slight image movement when appropriate.
- Avoid aggressive scaling.

C. PAGE TRANSITIONS
- Gentle opacity and position transitions.
- No excessive stagger delays.
- No transitions that make navigation feel slow.

D. SCROLL-BASED REVEALS
- Reveal selected sections as they enter the viewport.
- Use restrained movement and opacity.
- Do not animate every paragraph and icon.
- Avoid scroll-jacking.

E. LESSON-PROGRESSION MOTION
- Smoothly animate actual progress.
- Add a restrained active-node indicator.
- Use subtle connector-line transitions.
- Celebrate lesson completion with a polished microinteraction.

F. INTERACTIVE DIAGRAMS
- Animate electrical current paths where educationally meaningful.
- Show hoverable component information.
- Use clear selection states.
- Make diagrams accessible to keyboard and touch users.

G. ROBOTICS MOTION
- Use subtle mechanical movement in selected illustrations.
- Prefer meaningful movement that communicates function.
- Avoid perpetual, distracting animation.

H. PAGE-LEVEL ATMOSPHERE
- Introduce subtle background depth and restrained ambient motion where appropriate.
- Avoid expensive full-screen particle simulations.
- Keep the main content visually calm.

All animations must respect prefers-reduced-motion.

When reduced motion is enabled, remove unnecessary movement while preserving usability and visual hierarchy.

==================================================
11. PREMIUM INTERACTION DETAILS
==================================================

Pay close attention to microinteractions.

Implement polished states for:

- Buttons.
- Navigation links.
- Tabs.
- Dropdowns.
- Tooltips.
- Search fields.
- Progress indicators.
- Lesson cards.
- Locked lessons.
- Completed lessons.
- Dialogs.
- Notifications.
- Form validation.
- Loading skeletons.
- Empty states.
- Error states.

Include helpful hover feedback on desktop and appropriate touch feedback on mobile.

Use accessible focus indicators.

Avoid fake controls that look interactive but do nothing.

If an action is unavailable, clearly communicate that state.

All menus and dialogs should support keyboard navigation and proper dismissal behavior.

Use semantic HTML and accessible ARIA attributes where necessary.

==================================================
12. TYPOGRAPHY AND ICONOGRAPHY
==================================================

Choose a premium typography system.

Use a clean modern sans-serif for primary interface text.

Use a restrained monospace typeface for:
- Engineering identifiers.
- Technical measurements.
- System statuses.
- Circuit metadata.
- Small technical labels.

Possible typography choices include Inter, Geist, or another high-quality typeface compatible with the current stack.

Do not use too many font families.

Establish consistent styles for:
- Display headings.
- Page titles.
- Section headings.
- Body text.
- Captions.
- Technical metadata.
- Buttons.
- Numerical metrics.

Typography must remain readable at all viewport sizes.

Use a consistent icon library, such as Lucide, if compatible with the current stack.

Do not mix unrelated icon styles.

Avoid emojis as replacements for interface icons.

==================================================
13. LEARNING EXPERIENCE AND PRODUCT FUNCTIONALITY
==================================================

ZROBO is an educational product, not just a visual showcase.

Preserve the learning experience.

Every redesign decision must support comprehension and usability.

Make lesson discovery easy.

Make it obvious which lesson is available next.

Provide clear feedback when a user completes an activity.

Keep chapter progress understandable.

Preserve existing navigation and application state.

If the project already includes lesson content, quizzes, or user progress, preserve and integrate them.

If a component has no implementation behind it, do not invent a fake backend.

Use the existing data and service architecture.

If a frontend-only implementation is necessary, keep it honest and clearly separate demo data from real user data.

The application must remain functional after the redesign.

==================================================
14. TECHNICAL IMPLEMENTATION RULES
==================================================

Work within the existing project.

Before installing anything, inspect package.json and the existing dependency tree.

Use the current framework and architecture unless there is a compelling technical reason to change them.

Avoid unnecessary dependencies.

Do not replace the project with an unrelated starter template.

Do not rewrite the entire application when incremental improvements would be safer.

Do not delete existing functionality.

Do not introduce hardcoded viewport widths that break responsiveness.

Avoid:
- Horizontal overflow.
- Layout shifts.
- Unnecessary rerenders.
- Excessive blur filters.
- Huge background videos.
- Heavy particle systems.
- Excessive box shadows.
- Unoptimized images.
- Unnecessary JavaScript animation loops.

Use reusable components and consistent design tokens.

Keep the implementation maintainable.

Use appropriate loading states and error boundaries where relevant to the existing architecture.

If the project uses TypeScript, maintain proper types.

If it uses React, preserve component conventions and routing.

If it uses plain HTML, CSS, and JavaScript, improve the existing architecture without forcing a framework migration.

Do not merely create a separate static landing page while leaving the real application untouched.

==================================================
15. ACCESSIBILITY AND PERFORMANCE
==================================================

The website should be visually impressive without sacrificing performance.

Requirements:

- Responsive layouts.
- Semantic HTML.
- Keyboard-accessible controls.
- Visible focus indicators.
- Appropriate color contrast.
- Reduced-motion support.
- Optimized images.
- Lazy loading for appropriate below-the-fold assets.
- No unnecessary layout shifts.
- No avoidable console errors.
- Efficient animation techniques.
- Graceful handling of missing assets.
- Graceful handling of WebGL limitations.

Prefer transform and opacity animations where practical.

Do not use blur, filters, or continuously animated effects without considering performance.

Avoid introducing accessibility regressions.

==================================================
16. REQUIRED IMPLEMENTATION WORKFLOW
==================================================

Work through the project systematically.

PHASE 1 — AUDIT

Inspect the codebase, identify the framework, map the application structure, and understand existing functionality.

PHASE 2 — DESIGN SYSTEM

Implement the color tokens, typography, spacing, borders, shadows, component styles, and motion conventions.

PHASE 3 — APPLICATION SHELL

Redesign the global navigation, responsive application layout, sidebar, top bar, and content structure.

PHASE 4 — PRIMARY LEARNING EXPERIENCE

Redesign the existing learning-path screen shown in my screenshots.

Improve the chapter header, lesson nodes, progression states, lesson previews, and responsive layout.

PHASE 5 — DASHBOARD

Redesign the main dashboard to establish a premium first impression and clear learning priorities.

PHASE 6 — REMAINING EXISTING SCREENS

Apply the same design language to the other existing pages, including the laboratory, tutor, planner, profile, and 3D studio where those pages exist.

Do not create unnecessary placeholder pages just to make the navigation look complete.

PHASE 7 — MOTION AND INTERACTIONS

Implement purposeful animations, button feedback, page transitions, hover states, and accessible interaction patterns.

PHASE 8 — VISUAL POLISH

Refine alignment, spacing, typography, contrast, responsive behavior, and graphic composition.

Remove inconsistent styles and generic UI elements.

PHASE 9 — VERIFICATION

Run the available development and production checks.

Resolve build errors, type errors, broken imports, and obvious runtime issues.

Test the application at approximately:
- 1440 × 900 desktop.
- 1280 × 800 laptop.
- 768 × 1024 tablet.
- 390 × 844 mobile.

Use browser testing tools if available.

Inspect actual rendered screens rather than assuming the CSS looks correct.

Fix problems discovered during testing.

==================================================
17. DESIGN QUALITY GATE
==================================================

Before considering the task complete, ask yourself:

1. Does the application look intentionally designed for the web?
2. Does the desktop layout use space effectively?
3. Does the application have a distinctive identity?
4. Are the graphics high quality and relevant to robotics?
5. Does motion feel sophisticated rather than distracting?
6. Are the typography and spacing consistent?
7. Are the colors disciplined and coherent?
8. Is the learning path substantially better than the original?
9. Does every visible control have a meaningful behavior?
10. Does the mobile layout remain usable?
11. Are existing features and data preserved?
12. Does the application still run correctly?
13. Have visual regressions and console errors been checked?
14. Does the interface look polished even when animations are disabled?
15. Would the design look credible in a portfolio of premium digital products?

If the result still looks like a generic dashboard template, continue refining it.

If the result merely changes colors without improving composition, continue refining it.

If the interface remains a narrow mobile layout on desktop, fix it.

If the graphics are generic or the motion is excessive, improve them.

Do not stop after making a superficial styling pass.

==================================================
18. FINAL CREATIVE DIRECTION
==================================================

The final product should feel like:

"A premium robotics operating system where engineering education meets precision interface design."

It should have:
- The polish of premium desktop software.
- The clarity of excellent educational UX.
- The visual restraint of high-end industrial design.
- The technical character of a robotics laboratory.
- The motion quality of a carefully engineered interactive product.
- A distinctive ZROBO brand identity.

The theme is strictly based on black, charcoal, gray, white, and sophisticated electric blue.

Use cyan only as a restrained secondary accent.

Prioritize quality over visual noise.

Prioritize usability over decoration.

Prioritize real functionality over mockups.

Prioritize original visual composition over generic templates.

Start by inspecting the existing codebase, then implement the redesign directly in the project.

When finished, summarize:
- What was redesigned.
- Which components and files changed.
- Which interactions were implemented.
- Which existing features were preserved.
- Which checks and tests were run.
- Any remaining limitations.

IMPORTANT: Do not stop at an audit, a design plan, or a written explanation. Proceed with the actual implementation and verify the result.
</USER_REQUEST>
<ADDITIONAL_METADATA>
The current local time is: 2026-10-26T04:09:45+06:00.

The user's current state is as follows:
Active Document: c:\Users\DELL\Desktop\ZRobo\.env (LANGUAGE_UNSPECIFIED)
Cursor is on line: 1
Other open documents:
- c:\Users\DELL\Desktop\ZRobo\src\components\zrobo\AppShell.tsx (LANGUAGE_TSX)
- c:\Users\DELL\Desktop\ZRobo\src\data\curriculum.ts (LANGUAGE_TYPESCRIPT)
- c:\Users\DELL\Desktop\ZRobo\scratch\test-gemini.js (LANGUAGE_JAVASCRIPT)
- c:\Users\DELL\Desktop\ZRobo\src\routes\lab.arm.tsx (LANGUAGE_TSX)
- c:\Users\DELL\Desktop\ZRobo\src\components\zrobo\PageTransition.tsx (LANGUAGE_TSX)
</ADDITIONAL_METADATA>
<USER_SETTINGS_CHANGE>
The user changed setting `Model Selection` from Gemini 3.8 Flash (Medium) to Claude Sonnet 4.6 (Thinking). No need to comment on this change if the user doesn't ask about it. If reporting what model you are, please use a human readable name instead of the exact string.
</USER_SETTINGS_CHANGE>