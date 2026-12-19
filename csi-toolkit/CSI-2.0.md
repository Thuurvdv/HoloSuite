# CSI Toolkit 2.0 implementation record

## Stage 0 · Architecture audit

The source of record is `Free/csi-toolkit`. The manifest loads Vite's tracked `dist/main.js` and two CSS entry points. It declares Foundry 12 through 14 and requires HoloSuite Core. The application uses the shared legacy Application compatibility base, Handlebars partials, Foundry's native confirmations and file picker, and Core's launcher registration and theme tokens. CSI uses English template strings and a hidden world setting. Galactic Records provides a working precedent for nine-slice SVG frames.

The GM manager creates and edits cases in place and imports and exports normalized JSON. Players get a separate case browser. The live policy treats every existing case as shared and permits board edits through an active GM. CSI treats the legacy `visibility` fields as data. Galactic Records reads the case field for its linked-case picker. Hidden entities are visibly dimmed, and card notes are displayed on boards only for GMs. Preserve this policy and distinguish case status from actual access in the archive.

The board uses a translated and scaled DOM canvas with absolutely positioned cards and a shared SVG connection layer. Dragging updates attached lines using measured card rectangles. Pan and zoom are local, and publishing shares card positions. Timeline order is array order. Cases are stored in a world setting, and player writes and layout publishing use the existing module socket. The public API is consumed by Core and Galactic Records. Preserve selectors, actions, API, and storage formats.

Implement the frame assets and scoped theme primitives first, then the manager/browser templates, board shell and presentation-only inspector, card partial, SVG relationship styling, corkboard overrides, and dialog polish. Keep the inspector on prepared board data and use delegated actions. Validate with the Free type check and CSI build, then browser and Foundry QA where available. Key risks are theme overrides in Foundry 12, viewport-relative context-menu placement, focus during inspector updates, stale local theme overrides, and link anchoring with compact cards.

## Stage 1 · Frame system

Added two stretch-sliced SVG frames, semantic Core token fallbacks, square controls, focus and status treatments, and reduced-motion rules. Frame asset presence checked. Browser verification is recorded under Stage 8.

## Stage 2 · Case archive

Redesigned the separate GM manager and shared browser, including the in-place editor, access labeling, saved themes, dossier summaries, and empty states. Existing actions and form field names are retained. Scoped diff check passed.

## Stage 3 · Investigation workstation

Added the resizable shell, collapsible dossier, evidence matrix, Inspector, and live count and zoom strip. The Inspector reads the board's prepared data, keeps selection through updates, and exposes the existing actions. Panels overlay the matrix in narrow windows. Context creation now also has a keyboard-accessible entry point. Local layout drafts honor the currently saved theme. Delegated handlers are refreshed when the compatibility layer reuses the board root. Type check and module build passed.

## Stage 4 · Evidence cards

The card partial now renders four compact variants at the existing board width. Long fields and GM notes are available in the Inspector. Card actions and image popouts use accessible buttons, and broken images fall back to the category icon. Position and source data remain on the existing board model. Scoped diff check passed.

## Stage 5 · Relationship visuals

Added SVG endpoint markers, solid hit areas for dashed and dotted links, focus and click feedback, and keyboard editing. The existing renderer still updates the visible line, hit target, and label together. SVG markers follow the line automatically. Stored colors and styles retain their existing mapping. Scoped diff check passed.

## Stage 6 · Detective corkboard

Added a lightweight repeating cork SVG, four warm paper treatments, pinned classification strips, photograph mats, and string shadows. The presentation uses the existing `noir` value and the same card, link and editing templates as Database. Existing relationship colors and line patterns carry over to the corkboard.

## Stage 7 · Supporting surfaces

Matched the item and connection editors, case forms, menus, empty states, and scoped Foundry confirmations and fallback image popouts. Native notifications, image popouts, and the file picker retain Foundry behavior. Reduced-motion rules cover the new visual feedback.

Foundry 12 exposes its legacy confirmation dialog as a global class. CSI resolves that class before using the browser confirmation fallback.

## Files

- Source and bundle in `src/board-app.ts`, `src/constants.ts`, `src/item-editor-app.ts`, `src/main.ts`, and `dist/main.js`.
- Templates `case-manager.hbs`, `case-browser.hbs`, `case-board.hbs`, `item-card.hbs`, `board-item-editor.hbs`, and the new `board-inspector.hbs`.
- `styles/csi-toolkit.css` loads the new `styles/csi-workstation.css`.
- SVG assets `assets/ui/frame-workstation.svg`, `assets/ui/frame-record.svg`, and `assets/ui/cork-grain.svg`.
- Documentation in `README.md` reflects the current sharing and layout controls. This implementation record documents the stages.

The Inspector and drawer state live in the board application. The module ID, manifest, public API, case schema, socket protocol, and canvas coordinate model are preserved. Editing a case or card now retains its stored visibility field. CSI still opens cases as shared boards, and Galactic Records independently uses the legacy case visibility field when it offers linked cases to players.

## Stage 8 · Verification

- The Free workspace TypeScript check, CSI Vite build, bundle syntax check, CSS parse, and scoped Git whitespace check passed.
- Live browser checks used Foundry 12.343, 13.351, and 14.369. The harness exercised the Core launcher tile, changed the Core palette, and checked that repeated board renders leave one card editor per edit action.
- Used isolated Foundry worlds with separate GM and player Chrome sessions. Checked the board at 1920×1080, 1600×900, and 1366×768 and in a 570×515 Foundry window. Inspected Database, Noir, the GM and player archives, the item editor, and the delete confirmation. At the narrow size, the Inspector uses an overlay while the board retains its full width.
- Checked all four card categories, real pointer drag and SVG attachment, pan and zoom, category dimming, link creation, keyboard editing and deletion, and timeline reordering. Verified selection cleanup after deleting an inspected card and rendered the read-only template branch in isolation.
- Tested case creation, editing, deletion, legacy-shaped JSON import/export, theme switching with local positions and zoom, and shared layout publishing. The connected player edit propagated to the GM. Checked the HoloSuite launcher tile and opened a linked CSI case through the Galactic Records integration.
- Rendered 25 cards and 55 relationships with images, ran 30 drag commits, and repeatedly closed and reopened the board. This was a browser smoke test on the local workstation.
- CSI shares cases through its live browser. The Classified value is a case status. A private-case feature would require coordinated access rules for CSI, its world data and socket, and linked integrations.

## Integrated board update

The board uses a CSI-scoped style to suppress the native header while retaining Foundry's application frame, focus, resize and close lifecycle. Drag the window from any non-interactive area of the top banner. The toolbar ends with the localized Close button. Existing cases retain their positions and connection data.

Card titles select the record with a pointer or keyboard. The inspector hosts Edit, Link and Delete under More. The case-file timeline and inspector relationship list can locate cards on the canvas. Visible links use measured card bounds for their cubic paths. Fit can zoom below the former 45% floor to show dense boards. Noir uses the same controls with paper cards, pushpins and a fine-grained cork surface.

CSI's player-facing API, inspector, editor and player-originated case updates redact GM notes. The GM retains stored notes when applying player updates. Foundry's legacy shared world setting still includes these values in client data. This UI and API redaction does not provide server-side confidentiality.

This update was exercised with separate GM and player browser sessions in isolated Foundry 12 and 13 worlds, including 100 cards and 150 links, and application widths down to 570 pixels. The isolated Foundry 14 install failed during initialization before CSI loaded. To verify the update in a working Foundry 14 world, open a case as GM, move the window by its icon, resize, close and reopen, then switch board themes and exercise card and connection edits. Open the same case as a player and confirm edits sync and GM notes stay out of the player UI.

## Corkboard material refinement

The existing `noir` theme owns the binder, photo mounts and paper card styling in `csi-detective-shell.css`. The shared board template adds a decorative backing stroke and attachment markers only in this theme. Both strokes use the existing measured SVG path. The record editor and item deletion confirmation use the case's saved theme. Cards remain square to their saved coordinates so overlapping objects, hit areas and link anchors follow the same geometry.

The revised `cork-grain.svg`, revised `frame-detective.svg` and new `notebook-edge.svg` are original module assets under GPL-3.0-or-later. The Meridian Intercept and its demo imagery were used in isolated QA. The module displays the images supplied by each case.

The local Foundry 13 Chromium benchmark took 24 scripted samples at each board size. Median milliseconds before and after the refinement were 3.2 and 4.3 for a drag commit on 50 cards and 100 edges, and 4.4 and 4.7 on 100 cards and 150 edges. The corresponding pairs of zoom updates took 8.9 and 10.1 milliseconds, and 15.8 and 17.1 milliseconds. These timings cover browser script and layout work.

## Fantasy theme

Select **Fantasy** in the Case Manager's **Board Theme** field. Cases store the theme as `fantasy` in the existing board layout. The board and record editor use the same templates and controls as the other themes. The connection template selects brass tacks and uses the existing thread geometry for both paths. Item deletion confirmations take their appearance from the case's saved theme.

The original GPL-3.0-or-later assets in `assets/ui/fantasy` provide the scalable brass-edged window frame, a tiled walnut board, parchment corners and fibers, and the suspect dossier's wax seal. Card art comes from each case. The parchment overlays leave the shared rectangular card bounds available for interactions and thread anchors.

## Dedicated Timeline View

The Board and Timeline share the same case window, event IDs, Case File, Inspector and editor. The Timeline places events at equal intervals in the saved Case File order. Timing and reliability remain event metadata. View, filters and cameras stay in the open application instance, separate from shared facts. The GM can configure **Enable Timeline View** (on by default) and **Toggle Filter Bar** (off by default) for the world. The Board retains its timeline cards and Case File.

The layout engine computes one geometry for all three themes. The viewport pans and scales the shared layout. Pane controls, record navigation and writes use the existing CSI lifecycle and socket.

The player Timeline filters records marked hidden or GM-only before layout or linked-record preparation. Player save requests omit those events and their attachments, and the GM restores them from its copy of the case. The existing Board still treats hidden flags as dimming and the Foundry world setting delivers legacy case data to clients. The application does not provide server-side confidentiality or authenticated per-message sender identities, and there is no per-player publication model.

The local Foundry 12 and 13 smoke tests covered separate GM/player sessions and boards with 0, 1, 10, 50 and 100 timeline events. The 100-event cases had a median wheel-to-next-animation-frame sample of 9.8–9.9 ms in headless Chromium across the two installations. The SVG survived each sampled zoom update. These samples measure callback delay in the test environment.

### Manual QA for another Foundry installation

1. As GM, open an existing case and switch between Board and Timeline. Compare saved board positions and the two camera positions. Resize, collapse or restore the panels, and close and reopen the case window.
2. Check that events follow the Case File order, including tied times and text-only dates. Reorder an event and check both views. Toggle the filter bar with a search active and confirm the full list returns. Disable the dedicated view and verify that the Board still has its timeline cards and Case File.
3. Join the case as a player. Compare the public event count, names, axis extent and linked records. Confirm that player edits sync to the GM and that hidden events do not appear in the Timeline or its Inspector. Repeat in Database, Noir and Fantasy.

