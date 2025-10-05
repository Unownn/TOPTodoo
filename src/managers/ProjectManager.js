import { StorageManager } from "./StorageManager.js";

// Project manager class: contains the projects
export class ProjectManager {
  constructor() {
    this.key = "projects";
    this.projects = StorageManager.get(this.key);
  }

  // Add project
  addProject(project) {
    this.projects.push(project);
    this.save();
  }

  // Remove all projects
  clearProjects() {
    this.projects = [];
    this.save();
  }

  // Get projects
  getProjects() {
    return [...this.projects]; // defensive copy
  }

  // Delete project
  deleteProject(projectToDelete) {
    this.projects = this.projects.filter(project =>
        JSON.stringify(project) !== JSON.stringify(projectToDelete)
    );
    this.save();
  }

  // Update project
  updateProject(updatedProject) {
    this.projects = this.projects.map(project =>
      project.id === updatedProject.id ? updatedProject : project
    );
    this.save();
  }

  // Update localstorage on any changes
  save() {
    StorageManager.set(this.key, this.projects);
  }
}