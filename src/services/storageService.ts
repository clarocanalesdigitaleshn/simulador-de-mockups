import { SavedProject, SurveyConfig, VisualFlowConfig } from '../types';

const AUTOSAVE_KEY = 'simulador_mockups_autosave_v1';
const PROJECTS_KEY = 'simulador_mockups_projects_v1';

export interface AutosaveState {
  inputText: string;
  chatMode: 'whatsapp' | 'web' | 'messenger' | 'instagram';
  visualFlow: VisualFlowConfig;
  surveyConfig: SurveyConfig;
  binarySurveyConfig: SurveyConfig;
  instantMode?: boolean;
}

export const saveAutosave = (state: AutosaveState): void => {
  try {
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('No se pudo autoguardar en localStorage:', e);
  }
};

export const loadAutosave = (): Partial<AutosaveState> | null => {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<AutosaveState>;
  } catch (e) {
    console.warn('No se pudo leer el autoguardado:', e);
    return null;
  }
};

export const loadSavedProjects = (): SavedProject[] => {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.warn('No se pudieron cargar proyectos guardados:', e);
    return [];
  }
};

export const saveProjectToLibrary = (project: SavedProject): SavedProject[] => {
  const existing = loadSavedProjects();
  const idx = existing.findIndex(p => p.id === project.id || p.name.toLowerCase() === project.name.toLowerCase());
  let updated: SavedProject[];
  if (idx >= 0) {
    updated = [...existing];
    updated[idx] = { ...project, id: existing[idx].id };
  } else {
    updated = [project, ...existing];
  }
  try {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn('Error guardando proyecto:', e);
  }
  return updated;
};

export const deleteProjectFromLibrary = (id: string): SavedProject[] => {
  const updated = loadSavedProjects().filter(p => p.id !== id);
  try {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn('Error eliminando proyecto:', e);
  }
  return updated;
};

export const exportProjectToJsonFile = (project: SavedProject): void => {
  const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = (project.name || 'proyecto').replace(/[^a-zA-Z0-9_-]+/g, '_');
  a.href = url;
  a.download = `Mockup_${safeName}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
