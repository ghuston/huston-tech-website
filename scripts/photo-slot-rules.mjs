// The photo slot rules behind `npm run check:content`: every slot used in a post or page is in src/content/photo-slots.json, every
// slot's file lives under /images/, and a slot whose file is placed has real alt text. Pure: data in, plain-words problems out.

const SLOT_RE = /^[a-z0-9-]+\/[a-z0-9-]+$/;

/** Every `{ type: "photo", slot }` object anywhere inside a value. */
export function slotUses(value, found = []) {
  if (Array.isArray(value)) for (const entry of value) slotUses(entry, found);
  else if (value !== null && typeof value === "object") {
    if (value.type === "photo" && typeof value.slot === "string") found.push(value.slot);
    for (const entry of Object.values(value)) slotUses(entry, found);
  }
  return found;
}

/** Problems with the slot file and with every use. `uses` is a list of { where, data }; `fileExists(file)` says whether public/<file> is there. */
export function photoSlotProblems(slotsFile, uses, fileExists) {
  const out = [];
  const slots = slotsFile?.slots;
  if (slots === null || typeof slots !== "object") return ["photo-slots.json: it needs a \"slots\" object."];
  for (const [id, slot] of Object.entries(slots)) {
    if (!SLOT_RE.test(id)) out.push(`photo-slots.json: the slot id "${id}" must look like group/name, in lowercase letters, digits and hyphens.`);
    if (typeof slot.file !== "string" || !slot.file.startsWith("/images/") || slot.file.includes("..") || !slot.file.endsWith(".webp")) {
      out.push(`photo-slots.json: slot "${id}" needs a "file" under /images/ that ends in .webp.`);
    } else if (fileExists(slot.file) && (typeof slot.alt !== "string" || slot.alt.trim() === "")) {
      out.push(`photo-slots.json: slot "${id}" has its photo placed (${slot.file}) but no alt text; write what the photo shows.`);
    }
  }
  for (const { where, data } of uses) {
    for (const id of slotUses(data)) if (!Object.hasOwn(slots, id)) out.push(`${where}: the photo slot "${id}" is not in src/content/photo-slots.json.`);
  }
  return out;
}
