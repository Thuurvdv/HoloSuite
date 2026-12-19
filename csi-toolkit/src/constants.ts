export const MODULE_ID = "csi-toolkit";
export const MODULE_TITLE = "CSI Toolkit";
export const SOCKET_NAME = `module.${MODULE_ID}`;
export const INSPECTOR_TEMPLATE = `modules/${MODULE_ID}/templates/board-inspector.hbs`;
export const TIMELINE_CONTENT_TEMPLATE = `modules/${MODULE_ID}/templates/timeline-content.hbs`;
export const TEMPLATE_PATHS = [
  INSPECTOR_TEMPLATE,
  TIMELINE_CONTENT_TEMPLATE,
  `modules/${MODULE_ID}/templates/timeline-workspace.hbs`,
  `modules/${MODULE_ID}/templates/timeline-event.hbs`,
  `modules/${MODULE_ID}/templates/case-manager.hbs`,
  `modules/${MODULE_ID}/templates/case-browser.hbs`,
  `modules/${MODULE_ID}/templates/case-board.hbs`,
  `modules/${MODULE_ID}/templates/item-card.hbs`,
  `modules/${MODULE_ID}/templates/board-item-editor.hbs`
];
