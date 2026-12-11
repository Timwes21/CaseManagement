import { useState } from "react";
import type { Video } from "../../../dataModels";
import VideoDisplay from "./VideoDisplay";
import api from "../../../Services";
import UploadVideos from "./UploadVideos";
import { Download, Trash } from "lucide-react";


type Props = {
    caseId: string,
    videos: Video[],
    addScreenshot: (id:string, videoId:string, name: string) => void,
    addToVideos: (video: Video) => void,
    changeVideoName: (id: string, value: string) => void,
    removeFromVideos: (id: string) => void
}

export default function Videos({caseId, videos, addScreenshot, addToVideos, changeVideoName, removeFromVideos}: Props){
    const [addingVideo, setAddingVideo] = useState(false);
    const [viewingVideo, setShowingVideo] = useState<boolean>(false);
    const [chosenVideo, setChosenVideo] = useState<Video>();

    const deleteVideo = (video: Video) => {
        fetch(api.deleteVideo(video.id), {
            method: "DELETE"
        })
        .then(response=>{
            console.log(response);
            removeFromVideos(video.id);
            setShowingVideo(false);
        })
        .catch(e=>{
            console.log(e);
            
        })
    }

    const downloadVideo = async(video: Video) => {

        const response = await fetch(
            api.streamVideo(caseId, video.id)
        );

        if (!response.ok) {
            throw new Error("Download failed");
        }

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");
        link.href = url;
        link.download = video.filename;
        link.click();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    const videoList = (
        <>{viewingVideo? <VideoDisplay downloadVideo={downloadVideo} deleteVideo={deleteVideo} addScreenshot={addScreenshot} changeVideoName={changeVideoName} caseId={caseId} video={chosenVideo} setShowingVideo={setShowingVideo}/>: 
            <>
                
                    <div className="video-list">
                    {videos.map(video=>(
                        <div onClick={()=>{
                            setShowingVideo(true)
                            setChosenVideo(video);
                            }} key={video.id} className="video">
                            <p>{video.filename}</p>
                            <img src={api.getThumbnail(caseId, video.id)} alt="" />
                            <p>{new Date(video.recordTime).toLocaleString()}</p>
                            <div className="icon-buttons">
                                <button className="icon-button">
                                    <Download size={16}/>
                                </button>
                                <button className="icon-button">
                                    <Trash size={16}/>
                                </button>
                            </div>
                        </div>
                    ))}
                    </div>
            
            </>
            }
        </>
    )



    return (
        <>
        {!addingVideo && <button id="upload-video-button" onClick={()=>setAddingVideo(true)}>Upload Videos</button>}
        <div className="videos">

            {addingVideo?<UploadVideos caseId={caseId} addToVideos={addToVideos} setAddingVideo={setAddingVideo}/>:videoList}
        </div>
        </>
    )
}