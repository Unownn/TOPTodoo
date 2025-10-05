import "./styles.css";
import { StorageManager } from "./managers/StorageManager.js";
import { ProjectManager } from "./managers/ProjectManager.js";
import { UIController } from "./ui/UIController.js";

// Setup project only if localstorage is available
if (StorageManager.isAvailable()) {
  const manager = new ProjectManager();
  new UIController(manager);
} else {
  console.error("LocalStorage is not available.");
}