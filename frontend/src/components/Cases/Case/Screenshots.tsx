import { useEffect, useState } from "react";
import type { Screenshot } from "../../../dataModels"
import api from "../../../Services";
import ScreenshotDisplay from "./ScreenshotDisplay";
const API_URL = import.meta.env.VITE_API_URL;


type Props = {
    screenshots: Screenshot[],
    caseId: string
}

export default function Screenshots({screenshots, caseId}: Props){
    const [link, setLink] = useState("");
    const [viewingScreenshot, setViewingScreenshot] = useState(false);
    const [chosenScreenshot, setChosenScreenshot] = useState<Screenshot>();


    useEffect(()=> {
        console.log(screenshots);
        
    })

    const displayImage = (link: string, screenshot: Screenshot) => () => {
        setLink(link);
        setViewingScreenshot(true);
        setChosenScreenshot(screenshot)
    }

    const screenshotList = (
        <div className="screenshot-list">
            {screenshots.map(screenshot=>(
                <div onClick={displayImage(api.displayScreenshot(caseId, screenshot.id), screenshot)} key={screenshot.id} className="screenshot">
                    <img src={api.displayScreenshot(caseId, screenshot.id)} alt="" />
                    <p>{screenshot.name}</p>
                </div>
            ))}
        </div>

    )

    


    return (
        <div className="screenshots">
            {viewingScreenshot?<ScreenshotDisplay link={link} setViewingScreenshot={setViewingScreenshot} screenshot={chosenScreenshot}/>:screenshotList}
        </div>
    )
}