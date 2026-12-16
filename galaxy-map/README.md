# Galaxy Map

Build a star chart for your Foundry VTT campaign. Draw routes between systems, map their planets and stations, and share discoveries with your players. Run travel from the 2D chart or explore the same map in 3D.

![Galaxy Map Manager](https://raw.githubusercontent.com/Thuurvdv/HoloSuite/main/images/Galaxy%20Map%20Manager.png)

## What's new in 3.0.0

- Explore the galaxy in 3D with inclined orbits, custom skies, and faction territories.
- Edit waypoints directly on a route line and keep the chart clear with an attached side panel.
- Use hex sectors to set travel costs, block passage, or pause a trip for an encounter.
- Zoom more smoothly on large 2D charts.

[Full release notes](https://github.com/Thuurvdv/HoloSuite/releases/tag/galaxy-map-v3.0.0)

## Installation

Galaxy Map supports Foundry VTT 12–14 and requires HoloSuite Core. Install and enable both modules, then choose **Galaxy Map** in the HoloSuite launcher.

For manual installation, paste the [manifest URL](https://raw.githubusercontent.com/Thuurvdv/HoloSuite/main/galaxy-map/module.json) into Foundry's Install Module dialog. After updating an existing world, have the primary GM log in first so Galaxy Map can upgrade its saved maps.

## Build a map

1. Create a map in **Map Manager**. Use **Edit Galaxy** to set its name, background, visibility, and travel approval rule.
2. Right-click the chart to add a system. Drag its marker to position it, or open the system to add planets, moons, stations, and other locations.
3. Select a location or system and choose **Add Route**. Choose the destination, who can see it, and how much the journey costs.
4. Set the party's current location and reveal the places and routes players know about. Players can request travel along a visible route. Choose GM approval, majority vote, or unanimous agreement in **Edit Galaxy**.

Click a saved route on the chart to edit it. Click its gold line to add a waypoint between the neighbouring stops. Drag a numbered waypoint to move it, hover over it to find its coordinates, or right-click it to remove it. Enter coordinates directly if you prefer. For example, `25,40` is 25% from the left and 40% from the top. The return trip visits the stops in reverse order. To delete the route, use the trash button inside its editor.

The inspector attaches outside the map when there is room. When neither side fits, it opens below the chart. Drag empty chart space to pan. During route editing, you can also pan with the middle mouse button.

For a custom 2D background, a wide image such as 4096 × 2304 px works well. Markers stay in place on the image as you pan and zoom. You can pan past the image edge to reach a marker near the border.

## Explore in 3D

Click the cube in the map header to **Create Immersive Scene**. New scenes go into the light-blue **GalaxyMap** folder. Use the same button to reopen the scene later. You can also create a scene that opens directly into a system. Use Foundry's **Activate** command to bring players into the scene. The map and its contents still follow their visibility settings.

- Drag to orbit, right-drag to pan, and scroll or pinch to zoom. Pick a destination on the chart or from the list. Use **Follow** on a moving location to keep it in view. Click **Galaxy** to return to the galaxy camera.
- Use **Layers** to show labels, routes, orbits, or faction territories. Switch between **Holographic** and **Realistic** to change the look.
- Open **Surface & landing sites** to inspect a planet and view its linked scenes. Close the planet viewer to resume 3D with your camera, zoom, and selection. Use **Exit 3D** to return to the Foundry scene.

Open **3D Appearance & Positioning** in the 2D editor to change the sky, brightness, and territory thickness. A system can inherit those settings from the galaxy or set its own. Use a 2:1 panorama for a custom sky.

For individual locations, adjust height, size, axial tilt, and rotation speed. An orbiting location uses **Inclination** to tilt its orbit while keeping its radius. Detaching restores the location's saved height.

Immersive scenes need Foundry's canvas and WebGL 2. You can use the 2D editor if 3D is unavailable. Deleting a scene leaves the map in place. If a scene loses its map link, the GM can relink it from the scene.

## Sectors and travel

Use **Edit Galaxy → Navigation** to configure the galaxy grid or **Edit System → Navigation** for a single system. Grid features start enabled for systems without a saved preference. Turning them off hides the tools and saves the sector settings for when you turn the grid back on.

Set **Columns** and **Rows** to define the main grid. Fainter hexes fill the rest of the 2D view. Hexes inside the chart can still be entered. To set the size and position by hand, clear both counts and open **Fine-tune grid placement**.

Use **Edit sectors** to select a hex or drag across several. Hold Shift to add to your selection. On a single hex, saved settings appear checked. Uncheck one and apply to clear it. With several hexes selected, only checked settings are applied. Changing the grid geometry prompts you before clearing sector assignments.

- Saved routes can use GM-set prices or calculate time and fuel from ship rates and the sectors entered. Blocked sectors can stop either kind of route while the grid is enabled.
- Set an **Encounter chance (%)** and choose **Pause travel on encounter** to stop the party at that hex when the roll succeeds. The party's location is saved. The primary GM can choose **Continue travel** in 2D or 3D. You can also enable a macro that runs when the party enters the hex.
- Use **Faction territories** to show the overlay. **Faction prominence and reputation** opens the ratings panel. Choose **Painted sectors** under Navigation and assign a controlling faction in the sector editor to draw territory by hex. When a viewer has no visible painted faction sectors, the overlay uses visible faction-owned locations.

Sector macros receive `galaxyNavigation` with the map and system IDs, request ID, hex coordinates, step number, endpoints, and travel totals. Calculated duration is supplied in hours.

## Panorama credit

The bundled `assets/space-panorama.webp` is from [Multi-nebulae Spheremaps](https://www.spacespheremaps.com/multi-nebulae-spheremaps/) by TonyS of Space Spheremaps. It is included in WebP format. The [creator's terms](https://www.spacespheremaps.com/about/) reference [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and exclude AI image training. The panorama follows those terms separately from the module's GPL license.
