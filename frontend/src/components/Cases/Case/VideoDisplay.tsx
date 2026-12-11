import { useEffect, useRef, useState } from "react";
import type { Video } from "../../../dataModels";
import ScreenshotDisplay from "./ScreenshotDisplay";
import api from "../../../Services";
const API_URL = import.meta.env.VITE_API_URL;


type Props = {
    video: Video,
    caseId: string,
    addScreenshot: (id:string, videoId:string, name: string) => void    
    setShowingVideo: React.Dispatch<React.SetStateAction<boolean>>
    changeVideoName: (id: string, value: string) => void,
    deleteVideo: (video:Video) => void,
    downloadVideo: (video: Video) => Promise<void>
}

export default function VideoDisplay({video, caseId, addScreenshot, setShowingVideo, changeVideoName, deleteVideo, downloadVideo}: Props){
    const [editName, setEditName] = useState(false);
    const [nameField, setNameField] = useState<string>("");
    const videoRef = useRef<HTMLVideoElement>(null);


    

    const captureFrame = () => {
        const videoDiv = videoRef.current;
        console.log("video", video);
        
        if (!videoDiv) return;


        const canvas = document.createElement("canvas");

        canvas.height = videoDiv.videoHeight;
        canvas.width = videoDiv.videoWidth;
        console.log(videoDiv.videoWidth);
                

        const ctx = canvas.getContext("2d");
        console.log(ctx);
        
        if (!ctx) return;


        ctx.drawImage(videoDiv, 0, 0);

        canvas.toBlob((blob)=> {
            console.log("in to blob ", blob.type);
            
            if (!blob) return;
            console.log("blob in blob");

            const formData = new FormData();
            formData.append("blob", blob);

            fetch(api.saveScreenshot(caseId, video.id, video.filename),{
                method: "POST",
                body: formData
            })
            .then(async response=>{
                const {id, videoId, name} = await response.json();
                addScreenshot(id, videoId, name);
                
            })
            .catch(e=>console.log(e));

            
        }, "image/jpeg")

    }

    useEffect(()=>{
        setNameField(video.filename);


    }, [])

    const saveName = () => {
        if (nameField.trim() === video.filename) return;
        changeVideoName(video.id, nameField);
        setEditName(false);
    }

    const cancel = () => {
        setNameField(video.filename);
        setEditName(false);
    }




    return (
            <>
                <div className="buttons">
                    <button onClick={()=>setShowingVideo(false)}>Back</button>
                    <button onClick={captureFrame}>Screenshot</button>
                    <button onClick={()=>deleteVideo(video)} className="delete-button">Delete Video</button>
                    <button onClick={()=>downloadVideo(video)}>Download</button>

                </div>
                <div className="opened-video">
                    <video crossOrigin="anonymous" ref={videoRef} controls src={api.streamVideo(caseId, video.id)}></video>
                    <div className="video-info">


                        <div>
                            <div className="field">
                                {editName?
                                <>
                                    <input type="text" value={nameField}  onChange={e=>setNameField(e.target.value)}/>
                                    <div className="video-name-buttons">
                                        <button onClick={saveName}>Save</button>
                                        <button onClick={cancel}>Cancel</button>
                                    </div>
                                </>:
                                <>
                                    <p>{video.filename}</p>
                                    <button onClick={()=>setEditName(true)}>Change Name</button>
                                </>
                                }
                            </div>
                        </div>

                        <p>{new Date(video.recordTime).toLocaleString()}</p>
                    </div>
                </div>
            </>
        )
}