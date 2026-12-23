import { TEMPLATES } from "./constants.js";
import { Dnd5eImporterBuilder } from "./dnd5e-builder.js";
import { JsonImporterParser } from "./json-parser.js";
import { IMPORTER_SCHEMA_PROMPT } from "./schema-prompt.js";

const { ApplicationV2, DialogV2, HandlebarsApplicationMixin } = foundry.applications.api;
const localize = (key: string) => game.i18n.localize(`HOLOSUITEIMPORTER.${key}`);
const notify = (key: string, name: string) =>
  ui.notifications.info(game.i18n.format(`HOLOSUITEIMPORTER.Notifications.${key}`, { name }));

async function getDroppedActor(event: DragEvent): Promise<any> {
  const data = foundry.applications.ux.TextEditor.implementation.getDragEventData(event);
  const document = data.uuid ? await foundry.utils.fromUuid(data.uuid)
    : data.type === "Actor" && data.id ? game.actors.get(data.id) : null;
  if (document?.documentName === "Actor") return document;
  if (document?.documentName === "Token") return document.actor;
  return null;
}

export class ImporterApp extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "holosuite-importer",
    classes: ["holosuite-importer-window"],
    window: { title: "HOLOSUITEIMPORTER.App.Title", resizable: true },
    position: { width: 880, height: 720 },
    actions: {
      validate(this: ImporterApp) { void this.validateInput(); },
      import(this: ImporterApp) { void this.importInput(); },
      "copy-prompt"(this: ImporterApp) { void this.copySchemaPrompt(); },
      "clear-target"(this: ImporterApp) { void this.clearTarget(); },
      clear(this: ImporterApp) { void this.clearInput(); }
    }
  };

  static PARTS = { importer: { template: TEMPLATES.importer } };

  parser = new JsonImporterParser();
  builder = new Dnd5eImporterBuilder();
  jsonText = "";
  validationMessages: string[] = [];
  isValid = false;
  updateTargetActor: any = null;
  replaceItems = false;
  importing = false;

  async _prepareContext(options: any) {
    return {
      ...await super._prepareContext(options),
      jsonText: this.jsonText,
      isValid: this.isValid,
      validationMessages: this.validationMessages,
      hasValidation: this.validationMessages.length > 0,
      importing: this.importing,
      replaceItems: this.replaceItems,
      updateTarget: this.updateTargetActor ? {
        name: this.updateTargetActor.name,
        img: this.updateTargetActor.img,
        canReplaceItems: !this.updateTargetActor.isToken
      } : null
    };
  }

  _onRender(context: any, options: any) {
    super._onRender(context, options);
    const input = this.element.querySelector("[data-import-json]");
    const drop = this.element.querySelector("[data-update-target]");
    const replacement = this.element.querySelector("[data-replace-items]");
    input?.addEventListener("input", () => {
      this.readInput();
      this.validationMessages = [];
      this.isValid = false;
      const validation = this.element.querySelector("[data-validation]");
      validation?.classList.remove("is-valid");
      validation?.querySelector("ul")?.setAttribute("hidden", "");
      validation?.querySelector("[data-validation-instructions]")?.removeAttribute("hidden");
    });
    replacement?.addEventListener("change", () => { this.replaceItems = replacement.checked; });
    drop?.addEventListener("dragover", (event: DragEvent) => {
      event.preventDefault();
      if (!this.importing) drop.classList.add("is-dragging");
    });
    drop?.addEventListener("dragleave", () => drop.classList.remove("is-dragging"));
    drop?.addEventListener("drop", (event: DragEvent) => {
      drop.classList.remove("is-dragging");
      void this.selectUpdateTarget(event);
    });
  }

  readInput(): string {
    this.jsonText = this.element.querySelector("[data-import-json]")?.value ?? this.jsonText;
    return this.jsonText;
  }

  validateText(text: string) {
    this.jsonText = text;
    const result = this.parser.validate(text);
    this.validationMessages = result.valid ? ["Valid JSON"] : result.messages;
    this.isValid = result.valid;
    return result;
  }

  async validateInput() {
    const result = this.validateText(this.readInput());
    if (result.model) {
      try {
        this.builder.validate(result.model, this.updateTargetActor);
      } catch (error) {
        this.showError(error);
      }
    }
    await this.render();
  }

  async clearTarget() {
    this.readInput();
    this.updateTargetActor = null;
    this.replaceItems = false;
    await this.render();
  }

  async clearInput() {
    this.jsonText = "";
    this.validationMessages = [];
    this.isValid = false;
    await this.render();
  }

  async selectUpdateTarget(event: DragEvent): Promise<void> {
    event.preventDefault();
    if (this.importing) return;
    try {
      const actor = await getDroppedActor(event);
      if (this.importing) return;
      if (!actor || actor.pack || !actor.isOwner) {
        ui.notifications.warn(localize("Notifications.DropActorToken"));
        return;
      }
      this.readInput();
      this.updateTargetActor = actor;
      this.replaceItems = false;
      notify("UpdateTargetSelected", actor.name);
      await this.render();
    } catch (error) {
      ui.notifications.warn(localize("Notifications.DropActorToken"));
      console.warn("holosuite-importer | Could not resolve the dropped actor", error);
    }
  }

  async copySchemaPrompt(): Promise<void> {
    try {
      try {
        await navigator.clipboard.writeText(IMPORTER_SCHEMA_PROMPT);
      } catch {
        const textarea = document.createElement("textarea");
        textarea.value = IMPORTER_SCHEMA_PROMPT;
        textarea.style.position = "fixed";
        textarea.style.left = "-9999px";
        this.element.appendChild(textarea);
        try {
          textarea.select();
          if (!document.execCommand("copy")) throw new Error("Clipboard copy failed");
        } finally {
          textarea.remove();
        }
      }
      ui.notifications.info(localize("Notifications.PromptCopied"));
    } catch (error) {
      console.error("holosuite-importer | Failed to copy schema prompt", error);
      ui.notifications.error(localize("Notifications.PromptCopyFailed"));
    }
  }

  showError(error: unknown) {
    this.isValid = false;
    this.validationMessages = [error instanceof Error ? error.message : String(error)];
  }

  async importInput(): Promise<void> {
    if (this.importing) return;
    const result = this.validateText(this.readInput());
    if (!result.valid || !result.model) {
      await this.render();
      return;
    }

    const target = this.updateTargetActor;
    const replaceItems = this.replaceItems;
    this.importing = true;
    await this.render();
    try {
      if (target && replaceItems) {
        const confirmed = await DialogV2.confirm({
          window: { title: localize("Replace.Title") },
          content: `<p>${localize("Replace.Confirm")}</p>`,
          rejectClose: false,
          modal: true
        });
        if (!confirmed) return;
      }
      const imported = target
        ? await this.builder.updateActor(target, result.model, { replaceItems })
        : await this.builder.create(result.model);
      this.replaceItems = false;
      notify(target ? "UpdatedActor" : result.model.kind === "actor" ? "ImportedActor" : "ImportedItem", imported.name);
    } catch (error) {
      this.showError(error);
      console.error("holosuite-importer | Import failed", error);
      ui.notifications.error(localize("Notifications.ImportFailed"));
    } finally {
      this.importing = false;
      if (this.rendered) await this.render();
    }
  }
}
