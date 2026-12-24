use crate::config;
use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use std::sync::{Arc, Mutex};
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Emitter};

pub const TASKS_FILE_NAME: &str = "tasks.json";

#[derive(Serialize, Deserialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct TaskItem {
    pub id: String,
    pub title: String,
    pub estimated_pomodoros: u32,
    pub completed_pomodoros: u32,
    pub completed: bool,
}

#[derive(Serialize, Deserialize, Clone, Debug, Default)]
#[serde(rename_all = "camelCase")]
pub struct TasksSnapshot {
    pub items: Vec<TaskItem>,
    pub active_task_id: Option<String>,
}

impl TasksSnapshot {
    fn ensure_active_task(&mut self) {
        let active_valid = self
            .active_task_id
            .as_deref()
            .and_then(|id| self.items.iter().find(|t| t.id == id))
            .is_some_and(|t| !t.completed);

        if !active_valid {
            self.active_task_id = self
                .items
                .iter()
                .find(|t| !t.completed)
                .map(|t| t.id.clone());
        }
    }
}

fn tasks_file_path(app: &AppHandle) -> Result<PathBuf, String> {
    Ok(config::config_dir_path(app)?.join(TASKS_FILE_NAME))
}

fn load_tasks(app: &AppHandle) -> TasksSnapshot {
    let Ok(path) = tasks_file_path(app) else {
        return TasksSnapshot::default();
    };
    let Ok(raw) = std::fs::read_to_string(&path) else {
        return TasksSnapshot::default();
    };
    let mut snapshot = serde_json::from_str::<TasksSnapshot>(&raw).unwrap_or_default();
    for item in &mut snapshot.items {
        item.estimated_pomodoros = item.estimated_pomodoros.clamp(1, 99);
    }
    snapshot.ensure_active_task();
    snapshot
}

fn save_tasks(app: &AppHandle, snapshot: &TasksSnapshot) -> Result<(), String> {
    let path = tasks_file_path(app)?;
    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent)
            .map_err(|e| format!("Failed to create tasks directory: {e}"))?;
    }
    let json = serde_json::to_string_pretty(snapshot)
        .map_err(|e| format!("Failed to serialize tasks: {e}"))?;
    std::fs::write(&path, json).map_err(|e| format!("Failed to write tasks file: {e}"))?;
    Ok(())
}

fn emit_tasks(app: &AppHandle, snapshot: &TasksSnapshot) {
    let _ = app.emit("tasks-state", snapshot);
}

fn generate_id() -> String {
    let nanos = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(0);
    format!("t-{nanos}")
}

#[derive(Clone)]
pub struct TasksStore {
    inner: Arc<Mutex<TasksSnapshot>>,
}

impl TasksStore {
    pub fn load(app: &AppHandle) -> Self {
        Self {
            inner: Arc::new(Mutex::new(load_tasks(app))),
        }
    }

    pub fn snapshot(&self) -> TasksSnapshot {
        self.inner.lock().expect("tasks lock poisoned").clone()
    }

    pub fn add_task(
        &self,
        app: &AppHandle,
        title: String,
        estimated_pomodoros: u32,
    ) -> Result<TasksSnapshot, String> {
        let trimmed = title.trim().to_string();
        if trimmed.is_empty() {
            return Err("Task title cannot be empty".to_string());
        }

        let snapshot = {
            let mut guard = self.inner.lock().expect("tasks lock poisoned");
            let task = TaskItem {
                id: generate_id(),
                title: trimmed,
                estimated_pomodoros: estimated_pomodoros.clamp(1, 99),
                completed_pomodoros: 0,
                completed: false,
            };
            let new_id = task.id.clone();
            guard.items.push(task);
            if guard.active_task_id.is_none() {
                guard.active_task_id = Some(new_id);
            }
            guard.ensure_active_task();
            guard.clone()
        };

        save_tasks(app, &snapshot)?;
        emit_tasks(app, &snapshot);
        Ok(snapshot)
    }

    pub fn toggle_task(&self, app: &AppHandle, id: &str) -> Result<TasksSnapshot, String> {
        let snapshot = {
            let mut guard = self.inner.lock().expect("tasks lock poisoned");
            if let Some(task) = guard.items.iter_mut().find(|t| t.id == id) {
                task.completed = !task.completed;
            }
            guard.ensure_active_task();
            guard.clone()
        };

        save_tasks(app, &snapshot)?;
        emit_tasks(app, &snapshot);
        Ok(snapshot)
    }

    pub fn set_active_task(
        &self,
        app: &AppHandle,
        id: Option<String>,
    ) -> Result<TasksSnapshot, String> {
        let snapshot = {
            let mut guard = self.inner.lock().expect("tasks lock poisoned");
            guard.active_task_id = id.filter(|target_id| {
                guard
                    .items
                    .iter()
                    .any(|t| &t.id == target_id && !t.completed)
            });
            guard.ensure_active_task();
            guard.clone()
        };

        save_tasks(app, &snapshot)?;
        emit_tasks(app, &snapshot);
        Ok(snapshot)
    }

    pub fn update_task_estimate(
        &self,
        app: &AppHandle,
        id: &str,
        estimated_pomodoros: u32,
    ) -> Result<TasksSnapshot, String> {
        let snapshot = {
            let mut guard = self.inner.lock().expect("tasks lock poisoned");
            if let Some(task) = guard.items.iter_mut().find(|t| t.id == id) {
                task.estimated_pomodoros = estimated_pomodoros.clamp(1, 99);
                task.completed = task.completed_pomodoros >= task.estimated_pomodoros;
            }
            guard.ensure_active_task();
            guard.clone()
        };

        save_tasks(app, &snapshot)?;
        emit_tasks(app, &snapshot);
        Ok(snapshot)
    }

    pub fn delete_task(&self, app: &AppHandle, id: &str) -> Result<TasksSnapshot, String> {
        let snapshot = {
            let mut guard = self.inner.lock().expect("tasks lock poisoned");
            guard.items.retain(|t| t.id != id);
            guard.ensure_active_task();
            guard.clone()
        };

        save_tasks(app, &snapshot)?;
        emit_tasks(app, &snapshot);
        Ok(snapshot)
    }

    pub fn clear_completed(&self, app: &AppHandle) -> Result<TasksSnapshot, String> {
        let snapshot = {
            let mut guard = self.inner.lock().expect("tasks lock poisoned");
            guard.items.retain(|t| !t.completed);
            guard.ensure_active_task();
            guard.clone()
        };

        save_tasks(app, &snapshot)?;
        emit_tasks(app, &snapshot);
        Ok(snapshot)
    }

    pub fn record_focus_completion(&self, app: &AppHandle) -> Option<String> {
        let (snapshot, completed_title) = {
            let mut guard = self.inner.lock().expect("tasks lock poisoned");
            guard.ensure_active_task();
            let active_id = guard.active_task_id.clone()?;
            let task = guard.items.iter_mut().find(|t| t.id == active_id)?;

            task.completed_pomodoros = task.completed_pomodoros.saturating_add(1);
            let completed_title = if task.completed_pomodoros >= task.estimated_pomodoros {
                task.completed = true;
                Some(task.title.clone())
            } else {
                None
            };

            guard.ensure_active_task();
            (guard.clone(), completed_title)
        };

        if let Err(err) = save_tasks(app, &snapshot) {
            log::warn!("Failed to persist tasks after focus completion: {err}");
        }
        emit_tasks(app, &snapshot);
        completed_title
    }
}
