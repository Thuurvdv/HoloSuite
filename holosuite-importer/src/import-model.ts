export type ActorImportType = "npc" | "character";
export type ItemImportType = "weapon" | "equipment" | "consumable" | "feat" | "spell";
export type ImportType = ActorImportType | ItemImportType;

export interface ValidationResult {
  valid: boolean;
  messages: string[];
  model?: ImportModel;
}

export interface ImportModel {
  kind: "actor" | "item";
  sourceType: ImportType;
  actor?: ActorModel;
  item?: ItemModel;
}

export interface ActorModel {
  type: ActorImportType;
  name: string;
  img?: string;
  details?: Record<string, any>;
  attributes?: Record<string, any>;
  abilities?: Record<string, number>;
  skills?: Record<string, any>;
  senses?: Record<string, any>;
  languages?: string[];
  system?: Record<string, any>;
  effects?: Record<string, any>[];
  flags?: Record<string, any>;
  items: ItemModel[];
}

export interface ItemModel {
  type: ItemImportType;
  name: string;
  img?: string;
  description?: string;
  source?: string;
  activation?: Record<string, any>;
  target?: Record<string, any>;
  range?: Record<string, any>;
  duration?: Record<string, any>;
  uses?: Record<string, any>;
  activities?: Record<string, any>;
  damage?: any;
  attackBonus?: string | number;
  actionType?: string;
  properties?: string[];
  equipped?: boolean;
  proficient?: boolean;
  quantity?: number;
  weight?: number;
  price?: number | Record<string, any>;
  rarity?: string;
  armor?: Record<string, any>;
  weaponType?: string;
  consumableType?: string;
  level?: number;
  school?: string;
  preparation?: Record<string, any>;
  save?: Record<string, any>;
  system?: Record<string, any>;
  effects?: Record<string, any>[];
  flags?: Record<string, any>;
  raw?: Record<string, any>;
}
