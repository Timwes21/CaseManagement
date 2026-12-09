import { useState } from "react";
import type { Video } from "../../../dataModels";
import api from "../../../Services";

type Props = {
    caseId: string,
    addToVideos: (video: Video) => void,
    setAddingVideo
}

export default function UploadVideos({caseId, addToVideos, setAddingVideo}: Props){
    const [filesAdded, setFilesAdded] = useState<File[]>([]);
    const [message, setMessage] = useState("");
    const [dateTimeStamp, setDateTimeStamp] = useState(true);

    const submit = (e) => {
        e.preventDefault();
        const formData = new FormData();
        filesAdded.forEach(file=>{
            formData.append("videos", file);    
        })
        fetch(api.saveVideo(caseId),{
            method:"POST",
            body: formData
        })
        .then(response=>{console.log(response)
            setFilesAdded([]);
            return response.json();
        })
        .then(data => {
            console.log(data);
            
            data.forEach(video=>{
                addToVideos(video);
    
            })
        })
        .catch(e=>console.log(e))
    }


    const addFile = (e: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => {
        setFilesAdded(prev=>{
            const newFiles = Array.from(e.target.files);
            console.log(newFiles[0].lastModified);
            const files = [...prev, ...newFiles];
            console.log(files);
            return files;
        });
    }

    const returnFileSize = (filesize: number, unit: string) => {
        const base = 1024;

        const unitChosen = () => {
            switch (unit) {
                case "kb": return base;
                case "mb": return base ** 2;
                case "gb": return base ** 3;
            }
        };
        return `${(filesize/unitChosen()).toFixed(2)}${unit}`;
    }

    const removeFile = (file: File, index: number) => () => {
        setFilesAdded(prev=>{
            console.log(file.name);
            return prev.filter((_, i)=>i  !== index);
        })
    }

    
    return (
        <form className="add-video-form" onSubmit={submit} action="">
            <label id="add-video-label" htmlFor="video-file-input">+Add Video</label>
            <input multiple accept=".mp4,.MTS" id="video-file-input" name="addVideo" type="file" onChange={addFile}/>
            <div className="video-files-added">
                {filesAdded.map((file, index)=>(
                    <div key={file.name + "-" + index} className="video-being-added">
                        <div className="file-info">

                            <p className="file-name">{file.name}</p>
                            <p className="file-size">{returnFileSize(file.size, "mb")} {new Date(file.lastModified).toLocaleString()}</p>
                        </div>

                        <button className="delete-button-adding-video" onClick={removeFile(file, index)}>Delete</button>
                    </div>
                ))}
            </div>
            {filesAdded.length > 0 && <div className="video-form-buttons">
                <button className="delete-button">Save</button>
                <button onClick={()=>setFilesAdded([])}>Clear</button>
            </div>}
            <div className="field-checkbox">
                <input onClick={()=>setDateTimeStamp(prev=>!prev)} checked={dateTimeStamp} className="checkbox" type="checkbox" />
                <label htmlFor="">Date and Timestamp</label>
            </div>
            <button onClick={()=>setAddingVideo(false)}>Back</button>
            <>{message}</>
        </form>
    )
}