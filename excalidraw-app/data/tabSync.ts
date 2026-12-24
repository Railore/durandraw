import type { DrawingKeys } from "../app_constants";

type Version = "dataVersion" | "filesVersion";

// Different browser windows can edit the same drawing. Only compare
// timestamps belonging to that drawing, including when reactivating a tab.
export class BrowserVersions {
  private local = { dataVersion: -1, filesVersion: -1 };

  constructor(private keys: DrawingKeys) {}

  isNewer(type: Version) {
    return (
      Number(localStorage.getItem(this.keys[type]) ?? -1) > this.local[type]
    );
  }

  update(type: Version, timestamp = Date.now()) {
    try {
      localStorage.setItem(this.keys[type], String(timestamp));
      this.local[type] = timestamp;
    } catch (error) {
      console.error(error);
    }
  }

  reset() {
    this.update("dataVersion", -1);
    this.update("filesVersion", -1);
  }
}
