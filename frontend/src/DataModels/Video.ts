
import api from "../Services"

interface Input {
    id: string
    filename: string
    recordTime: string
    storageKey: string
}

export class Video{
    id: string
    filename: string
    recordTime: string
    storageKey: string


    constructor(input: Input){
        this.id = input.id;
        this.filename = input.filename;
        this.recordTime = input.recordTime;
        this.storageKey = input.storageKey;
    }

    async downloadVideo(caseId: string) {
        const response = await fetch(
            api.streamVideo(caseId, this.id)
        );

        if (!response.ok) throw new Error("Download failed");

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = this.filename;
        link.click();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
}