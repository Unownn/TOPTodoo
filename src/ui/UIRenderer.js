import { format } from "date-fns";
import { Project } from "../models/Project";
import { Todo } from "../models/Todos";

// UI renderer: responsible for UI rendering
export class UIRenderer {
    // To change object data, we need to have some reference to project manager
    constructor(projectManager) {
        this.projectManager = projectManager;
    }

    // Card renderer
    renderProjectCard(project, options = {}) {
        // Card outer box
        const card = document.createElement("div");
        card.className = "card";

        // Left side of card: project info
        const cardLeft = document.createElement("div");
        cardLeft.className = "cardLeft";
        cardLeft.innerHTML = `
            <div>
                <div class="project-title">${project.title}</div>
                <div class="project-meta">
                    <div><strong>Description:</strong> ${project.description}</div>
                    <div><strong>Due:</strong> ${format(project.dueDate, 'dd-MM-yyyy')}</div>
                    <div><strong>Priority:</strong> ${project.priority}</div>
                    <div><strong>Todos:</strong> ${project.todos.length}</div>
                </div>
                <div class="project-notes">
                    <strong>Notes:</strong> ${project.notes}
                </div>
            </div>
        `;

        // Build the card
        card.appendChild(cardLeft);

        // Optional delete button on right side
        if (options.showDeleteButton) {
            const cardRight = document.createElement("div");
            cardRight.className = "cardRight";

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";
            deleteBtn.addEventListener("click", (e) => {
                e.stopPropagation(); // prevent triggering onClick
                this.projectManager.deleteProject(project);
                this.updateProjectContent(this.projectManager.getProjects());
            });

            cardRight.appendChild(deleteBtn);
            card.appendChild(cardRight);
        }

        // Optional click handler (e.g. to open full view)
        if (typeof options.onClick === "function") {
            card.addEventListener("click", () => options.onClick(project));
        }

        return card;
    }

    // Dsiplay all projects
    updateProjectContent(projects) {
            this.resetContentDiv();
            const content = document.getElementById("content");

            // ALL projects header with add/sort elements
            const projectHeader = document.createElement("div");
            projectHeader.className = "projectHeader";
            projectHeader.innerHTML = `
                <button id="addButton" class="headerBtn">+</button>
                <div>
                    <label for="sort">Sort by</label>
                    <select name="sort" id="sort">
                        <option value="Name">Name</option>
                        <option value="Priority">Priority</option>
                        <option value="Due Date">Due date</option>
                    </select>
                </div>
            `;
            content.appendChild(projectHeader);
            this.attachListeners();

            projects.forEach((item) => {
                const card = this.renderProjectCard(item, {
                    onClick: () => this.displayProject(item),
                });
                content.appendChild(card);
            });
        }

    // Display single project
    displayProject(proj) {
        this.resetContentDiv();
        const content = document.getElementById("content");

        // Header
        const projectHeader = document.createElement("div");
        projectHeader.className = "projectHeader";
        projectHeader.innerHTML = `<button id="addTodos" class="headerBtn">Add todo</button>`;

        const card = this.renderProjectCard(proj, { showDeleteButton: true });

        const list = document.createElement("div"); // container for todos
        list.id = "todoList";

        // Build todos using a fragment
        const frag = document.createDocumentFragment();
        proj.todos.forEach((item, i) => {
            const outer = document.createElement("div");
            outer.className = "todoStyle todoOuter";
            outer.classList.add(item.done ? "complete" : "incomplete");
            outer.dataset.index = String(i); // <= key for delegation

            const left = document.createElement("div");
            left.className = "todoLeft";
            left.innerHTML = `
            <div><strong>Task name:</strong> ${item.title}</div>
            <div><strong>Complete:</strong> ${item.done}</div>
            <button class="todoToggle" type="button">Toggle on/off</button>
            `;

            const right = document.createElement("div");
            right.className = "cardRight";
            const del = document.createElement("button");
            del.className = "todoDelete";
            del.type = "button";
            del.textContent = "Delete";
            right.appendChild(del);

            outer.appendChild(left);
            outer.appendChild(right);
            frag.appendChild(outer);
        });
        list.appendChild(frag);

        content.appendChild(projectHeader);
        content.appendChild(card);
        content.appendChild(list);

        // One listener for all toggle/delete clicks (delegation)
        list.addEventListener("click", (e) => {
            const btn = e.target.closest("button");
            if (!btn) return;
            const row = e.target.closest(".todoStyle");
            if (!row) return;
            const idx = Number(row.dataset.index);
            if (Number.isNaN(idx)) return;

            if (btn.classList.contains("todoToggle")) {
            this.toggleByIndex(idx, proj);
            } else if (btn.classList.contains("todoDelete")) {
            this.deleteTodoByIndex(idx, proj);
            }
        });

        // Add todo
        document.querySelector("#addTodos").addEventListener("click", () => this.openTodoForm(proj));
    }

    // Delete a todo by index
    deleteTodoByIndex(idx, proj) {
        proj.todos.splice(idx, 1);
        this.projectManager.updateProject(proj);
        this.displayProject(proj);
    }

    // Toggle a todo by index
    toggleByIndex(idx, proj) {
        const t = proj.todos[idx];
        if (!t) return;
        t.done = !t.done;
        this.projectManager.updateProject(proj);
        this.displayProject(proj);
    }


    // Open a form to add projects
    openProjectForm(){
        // Prevent multiple modals
        if (document.getElementById("projectModal")) return;

        // Create the form div/modal
        const modal = document.createElement("div");
        modal.id = "projectModal";
        modal.className = "modal-overlay";
        modal.innerHTML = `
            <div class="modal">
                <h2>Add New Project</h2>
                <form id="projectForm" class="modal-form">
                    <label>Title: <input type="text" name="title" required></label>
                    <label>Description: <textarea name="description" required></textarea></label>
                    <label>Due Date: <input type="date" name="dueDate" required></label>
                    <label>Priority:
                        <select name="priority">
                            <option value="Low">Low</option>
                            <option value="Medium" selected>Medium</option>
                            <option value="High">High</option>
                        </select>
                    </label>
                    <label>Notes: <textarea name="notes"></textarea></label>

                    <div class="form-buttons">
                        <button type="submit" class="submitBtn">Add Project</button>
                        <button type="button" class="cancelBtn">Cancel</button>
                    </div>
                </form>
            </div>
        `;

        document.body.appendChild(modal);

        // Add event handlers to the form
        const form = document.getElementById("projectForm");
        form.addEventListener("submit", (e) => {
            e.preventDefault();

            const formData = new FormData(form);
            const project = new Project(formData.get("title"), 
                        formData.get("description"),
                        formData.get("dueDate"),
                        formData.get("priority"),
                        formData.get("notes"),
                        []);
            // Save to localStorage and conclude the operation
            this.projectManager.addProject(project); 
            let projects = this.projectManager.getProjects("projects");

            this.closeModal();
            this.updateProjectContent(projects);
        });

        // Cancel button listener
        modal.querySelector(".cancelBtn").addEventListener("click", () => {
            this.closeModal();
        });
    }

    // Open a form to add projects
    openTodoForm(proj){
        // Prevent multiple modals
        if (document.getElementById("projectModal")) return;

        // Create the form div/modal
        const modal = document.createElement("div");
        modal.id = "projectModal";
        modal.className = "modal-overlay";
        modal.innerHTML = `
            <div class="modal">
                <h2>Add New Task</h2>
                <form id="projectForm" class="modal-form">
                    <label>Task Name: <input type="text" name="taskName" required></label>
                    <label>
                    Complete:
                    <input type="checkbox" name="done">
                    </label>

                    <div class="form-buttons">
                        <button type="submit" class="submitBtn">Add Project</button>
                        <button type="button" class="cancelBtn">Cancel</button>
                    </div>
                </form>
            </div>
        `;

        document.body.appendChild(modal);

        // Add event handlers to the form
        const form = document.getElementById("projectForm");
        form.addEventListener("submit", (e) => {
            e.preventDefault();

            const formData = new FormData(form);
            const done = form.querySelector('[name="done"]').checked;
            const todo = new Todo(formData.get("taskName"), done);
            proj.todos.push(todo);

            // Save to localStorage and conclude the operation
            this.projectManager.updateProject(proj);

            this.closeModal();
            this.resetContentDiv();
            this.displayProject(proj);
        });

        // Cancel button listener
        modal.querySelector(".cancelBtn").addEventListener("click", () => {
            this.closeModal();
        });
    }

    // Close modal
    closeModal() {
        const modal = document.getElementById("projectModal");
        if (modal) modal.remove();
    }

    // Add listeners for header component
    attachListeners(){
        const btn = document.querySelector("#addButton");
        btn.addEventListener("click", () => this.openProjectForm());

        const selector = document.querySelector("#sort");
        selector.addEventListener("change", () => this.changeSortMethod());
    }
    
    // TODO: Called by changing the sort by option
    changeSortMethod() {

    }

    // Load every todo (across all projects)
    loadAllTodos() {
        this.resetContentDiv();
        const content = document.getElementById("content");

        // Header
        const header = document.createElement("div");
        header.className = "projectHeader";
        header.innerHTML = `<h2>All todos</h2>`;
        content.appendChild(header);

        const list = document.createElement("div");
        list.id = "todoList";
        content.appendChild(list);

        const projects = this.projectManager.getProjects();
        const frag = document.createDocumentFragment();

        projects.forEach((proj, pIdx) => {
            proj.todos.forEach((todo, tIdx) => {
            const row = document.createElement("div");
            row.className = "todoStyle todoOuter";
            row.classList.add(todo.done ? "complete" : "incomplete");
            // store indexes for delegation
            row.dataset.projectIndex = String(pIdx);
            row.dataset.todoIndex = String(tIdx);

            const left = document.createElement("div");
            left.className = "todoLeft";
            left.innerHTML = `
                <div><strong>Project:</strong> ${proj.title}</div>
                <div><strong>Task:</strong> ${todo.title}</div>
                <div><strong>Complete:</strong> ${todo.done}</div>
                <button class="todoToggle" type="button">Toggle on/off</button>
            `;

            const right = document.createElement("div");
            right.className = "cardRight";
            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "todoDelete";
            delBtn.textContent = "Delete";
            right.appendChild(delBtn);

            row.appendChild(left);
            row.appendChild(right);
            frag.appendChild(row);
            });
        });

        if (!frag.childNodes.length) {
            const empty = document.createElement("div");
            empty.textContent = "No todos yet.";
            content.appendChild(empty);
        } else {
            list.appendChild(frag);
        }

        // One listener for all toggle/delete buttons
        list.addEventListener("click", (e) => {
            const btn = e.target.closest("button");
            if (!btn) return;
            const row = e.target.closest(".todoStyle");
            if (!row) return;

            const pIdx = Number(row.dataset.projectIndex);
            const tIdx = Number(row.dataset.todoIndex);
            const projectsNow = this.projectManager.getProjects(); // re-read in case of changes
            const proj = projectsNow[pIdx];
            if (!proj) return;

            if (btn.classList.contains("todoToggle")) {
            proj.todos[tIdx].done = !proj.todos[tIdx].done;
            this.projectManager.updateProject(proj);
            this.loadAllTodos(); // re-render this view
            } else if (btn.classList.contains("todoDelete")) {
            proj.todos.splice(tIdx, 1);
            this.projectManager.updateProject(proj);
            this.loadAllTodos();
            }
        });
    }


    // Load every todo for projects due *today*
    loadAllTodosToday() {
        this.resetContentDiv();
        const content = document.getElementById("content");

        const header = document.createElement("div");
        header.className = "projectHeader";
        header.innerHTML = `<h2>Today's todos</h2>`;
        content.appendChild(header);

        const list = document.createElement("div");
        list.id = "todoList";
        content.appendChild(list);

        const isSameDay = (a, b) =>
            a.getFullYear() === b.getFullYear() &&
            a.getMonth() === b.getMonth() &&
            a.getDate() === b.getDate();

        const today = new Date();
        const projects = this.projectManager.getProjects();
        const frag = document.createDocumentFragment();

        projects.forEach((proj, pIdx) => {
            const d = proj.dueDate ? new Date(proj.dueDate) : null;
            if (!d || Number.isNaN(+d) || !isSameDay(d, today)) return;

            proj.todos.forEach((todo, tIdx) => {
            const row = document.createElement("div");
            row.className = "todoStyle todoOuter";
            row.classList.add(todo.done ? "complete" : "incomplete");
            row.dataset.projectIndex = String(pIdx);
            row.dataset.todoIndex = String(tIdx);

            const left = document.createElement("div");
            left.className = "todoLeft";
            left.innerHTML = `
                <div><strong>Project:</strong> ${proj.title}</div>
                <div><strong>Task:</strong> ${todo.title}</div>
                <div><strong>Complete:</strong> ${todo.done}</div>
                <button class="todoToggle" type="button">Toggle on/off</button>
            `;

            const right = document.createElement("div");
            right.className = "cardRight";
            const delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "todoDelete";
            delBtn.textContent = "Delete";
            right.appendChild(delBtn);

            row.appendChild(left);
            row.appendChild(right);
            frag.appendChild(row);
            });
        });

        if (!frag.childNodes.length) {
            const empty = document.createElement("div");
            empty.textContent = "Nothing due today.";
            content.appendChild(empty);
        } else {
            list.appendChild(frag);
        }

        // Same delegation pattern; re-render this view after actions
        list.addEventListener("click", (e) => {
            const btn = e.target.closest("button");
            if (!btn) return;
            const row = e.target.closest(".todoStyle");
            if (!row) return;

            const pIdx = Number(row.dataset.projectIndex);
            const tIdx = Number(row.dataset.todoIndex);
            const projectsNow = this.projectManager.getProjects();
            const proj = projectsNow[pIdx];
            if (!proj) return;

            if (btn.classList.contains("todoToggle")) {
            proj.todos[tIdx].done = !proj.todos[tIdx].done;
            this.projectManager.updateProject(proj);
            this.loadAllTodosToday();
            } else if (btn.classList.contains("todoDelete")) {
            proj.todos.splice(tIdx, 1);
            this.projectManager.updateProject(proj);
            this.loadAllTodosToday();
            }
        });
    }


    // Clear the div so we don't add on top of existing content
    resetContentDiv() {
        const content = document.getElementById("content");
        content.innerHTML = "";
    }
}