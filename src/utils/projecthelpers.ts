// @/utils/projectHelpers.ts
export const updateProjectNameInStorage = (projectId: string, projectName: string) => {
  localStorage.setItem(`project_${projectId}`, projectName);
};

export const clearProjectFromStorage = (projectId: string) => {
  localStorage.removeItem(`project_${projectId}`);
};