const API_URL = import.meta.env.VITE_API_URL;


const api = {
    getCases: API_URL + "/case/get-cases",
    createCase: API_URL + "/case/create-case",
    saveVideo: (caseId: string) => 
        API_URL + "/videos/save-video/" + caseId,
    getThumbnail: (caseId: string, videoId: string) => 
        API_URL + `/videos/get-thumbnail/${caseId}/${videoId}`,
    saveScreenshot: (caseId: string, videoId: string, filename: string) => 
        `${API_URL}/screenshot/save/${caseId}/${videoId}/${filename}`,
    deleteVideo: (videoId: string) => 
        API_URL + `/videos/delete/${videoId}`,
    streamVideo: (caseId, videoId) =>
        API_URL + `/videos/stream/${caseId}/${videoId}`,
    displayScreenshot: (caseId: string, screenshotId: string) =>
        `${API_URL}/screenshot/get/${caseId}/${screenshotId}`,
    renameVideo: (videoId) =>
        API_URL + `/videos/rename/${videoId}`,
    createNote: (caseId: string) => 
        API_URL + "/notes/create-note/" + caseId,
    editNote: (noteId: string) =>
        API_URL + "/notes/edit-note/" + noteId,
    deleteNote: (noteId: string) =>
        API_URL + "/notes/delete-note/" + noteId
    

}

export default api