# Crime Scene Investigation Toolkit

The Crime Scene Investigation Toolkit (CSI Toolkit) is a system-agnostic Foundry VTT module for running investigation-driven games. Whether your campaign is a cyberpunk noir, a sci-fi police procedural, a horror mystery, or a classic detective story, this module gives you a visual case board where the GM and players can organize evidence, suspects, locations, and timelines together.

## What Does It Do?

- Provides a full case management system where the GM creates and organizes investigation cases.
- Each case gets its own interactive board where evidence, suspects, locations, and timeline entries appear as draggable cards.
- Cards can be connected with visual lines to show relationships, and those lines can be colored and styled (solid, dashed, or dotted) to represent different types of links.
- Players can open shared case boards, drag cards around, add their own connections, and contribute to the investigation in real time.
- Three built-in visual themes are available. Choose a sci-fi police database, a Noir precinct board, or a Fantasy investigator's study.
- Cases can be imported and exported as JSON files, making it easy to share investigations between worlds or back them up.

## Tutorial: Using the CSI Toolkit as a GM

### Creating Your First Case

1. Enable **Crime Scene Investigation Toolkit** & **Holosuite-core** in your Foundry world.
2. Open **CSI Toolkit** from the HoloSuite launcher.
3. Click **Create case** to start a case. Give it a title, subtitle (like a case number), and a short description.
4. Set its status and choose a board theme. **Database** uses a sci-fi plotting surface, **Noir** uses green-grey felt and mounted photos, and **Fantasy** uses a walnut board with parchment records. Choose **Smooth** or **Straight** under **Connector Shape**. All cases appear in the shared browser, including cases with a Classified status.

### Building the Case Board

1. Open your case and switch to the board view.
2. Right-click on the board or use **Add** to create evidence, suspects, locations, timeline entries, or connections.
3. Each card has fields for its record type. When adding or editing a card, the GM can set **Visibility** to **Players** (the default) or **GM only**.
4. Drag cards around the board to arrange them however makes sense for your investigation.
5. To connect two cards, use the click-to-connect feature: click the connect action on one card, then click the card you want to link it to. A line appears between them.
6. Edit connections to add labels (like "found at" or "last seen with"), choose a color, and pick a line style.
7. Use board dimming to temporarily fade out card types you do not want to focus on, without deleting anything.

### Running the Investigation During a Session

1. Players can open shared cases from the HoloSuite launcher and contribute to visible cards. CSI Toolkit omits GM-only cards and their attached connections from player views and exports.
2. As new evidence comes in during the session, add cards to the board.
3. Reorder timeline entries from the **Case File** panel to keep the chronology straight.
4. Board edits sync to connected players through the GM. Use **Publish layout** to share card positions.

Card visibility applies in CSI Toolkit. The module stores case data in a shared Foundry world setting, which remains accessible to player clients.

### Reconstructing the Timeline

1. Choose **Timeline** in the case toolbar. It follows the order in the Board's Case File. Use the up and down controls in the Case File or event Inspector to change that order.
2. The GM can use **Configure Settings → Module Settings → CSI Toolkit** to change **Enable Timeline View** (on by default) and **Toggle Filter Bar** (off by default). Turning on the filter bar adds event search and a reliability filter.
3. Use **Add timeline event** or edit an existing event. Keep its original time or date label and open **Timing and duration** to enter optional coordinates. Enter relative minutes on a named scale or use a clock with explicit days. For example, 23:59 on Day 0 through 00:01 on Day 1 is a two-minute event. Information reliability is separate from timing precision.
4. Scroll or drag the timeline to browse events. With the timeline focused, use the left and right arrow keys to move between events, or Home and End to jump to the beginning or end. Select an event to inspect related records or locate it on the Board. Event Notes stay local to your browser and Foundry user.

### Importing and Exporting

- Click **Export** in the Case Manager to download a case as a JSON file.
- Click **Import** to load a previously exported case.


## Tutorial: Using the CSI Toolkit as a Player

### Opening a Case

1. Open **CSI Toolkit** from the HoloSuite launcher.
2. The shared case browser lists the available investigations.
3. Click on a case to open its board.

### Working the Board

1. Drag cards around to organize the investigation. Positions stay local until you choose **Publish layout**.
2. Click a card or use its **Inspect card** action to see its available details, full image, and relationships.
3. Create connections between cards by using the connect action on a card and then clicking another card. Use this to map out your theories.
4. Edit connections to add labels describing the relationship.
5. Hover over connection lines to see their labels.

### Things to Know

- You can contribute to shared boards while a GM is connected.
- Cards and connections can be edited or deleted from the board view.
