import { writeFileSync } from "node:fs";
import { buildCollection } from "./build-collection.mjs";
import { folders } from "./suite.mjs";

const output = new URL("../postman/HW06-EShop.postman_collection.json", import.meta.url);
writeFileSync(output, JSON.stringify(buildCollection(folders), null, 2) + "\n");
