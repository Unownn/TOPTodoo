import { format } from "date-fns";
import { UIRenderer } from "../ui/UIRenderer.js"
import { Project } from "../models/Project.js";

// UI controller: responsible for UI elements minus rendering
export class UIController {
  constructor(projectManager) {
    this.projectManager = projectManager;
    this.UIRenderer = new UIRenderer(this.projectManager);
    this.init();
  }

  // Init the UI class
  init() {
    this.attachButtonListeners();
  }

  // Activate the button interactions / event listeners
  attachButtonListeners() {
    document.querySelectorAll("button").forEach((button) => {
      button.addEventListener("click", () => {
        switch (button.textContent) {
          case "All Todos":
            this.loadTodos();
            break;
          case "Todays todos":
            this.loadTodaysTodos();
            break;
          case "Projects":
            this.showProjects();
            break;
        }
      });
    });
  }

  // Load all todos
  loadTodos() {
    this.UIRenderer.loadAllTodos();
    
    /*
    const today = new Date();
    const dateString = today.toDateString();
    const projectobj1 = new Project("First", "First", today, 0, "First", []);
    const projectobj2 = new Project("Second", "First", today, 0, "First", []);
    const projectobj3 = new Project("Third", "First", today, 0, "First", []);
    const projectobj4 = new Project("Fourth", "First", today, 0, "First", []);
    const projectobj5 = new Project("Fifth", "First", today, 0, "First", []);
    this.projectManager.addProject(projectobj1);
    this.projectManager.addProject(projectobj2);
    this.projectManager.addProject(projectobj3);
    this.projectManager.addProject(projectobj4);
    this.projectManager.addProject(projectobj5);*/
  }

  // Load todays todos
  loadTodaysTodos() {
    this.UIRenderer.loadAllTodosToday();
    
    /*this.projectManager.clearProjects();
    console.log("Cleared projects.");*/
  }
  // Load all projects
  showProjects() {
    this.UIRenderer.updateProjectContent(this.projectManager.getProjects());
  }
}