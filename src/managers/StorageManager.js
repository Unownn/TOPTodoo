// Store manager class: responsible interacting with localstorage directly
export class StorageManager {

  // Get the key pair from localstorage
  static get(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  // Update the key pair on localstorage
  static set(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  // Check if localstorage is available
  static isAvailable() {
    try {
      const test = "__storage_test__";
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  }
}