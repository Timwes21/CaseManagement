import { useState } from "react";
import type { Screenshot } from "../../../dataModels";

type Props = {
    link: string,
    setViewingScreenshot,
    screenshot: Screenshot
}

export default function ScreenshotDisplay({link, setViewingScreenshot, screenshot}: Props){
    const [editName, setEditName] = useState(false);
    const [nameField, setNameField] = useState<string>("");
    return (
        <>
            <div className="buttons">
                <button onClick={()=>setViewingScreenshot(false)}>Back</button>
            </div>
            <div className="opened-screenshot">
                <img src={link} alt="" />
                <div className="video-info">


                    <div>
                        <div className="field">
                            {editName?
                            <>
                                <input type="text" value={nameField}  onChange={e=>setNameField(e.target.value)}/>
                                {/* <div className="video-name-buttons">
                                    <button onClick={saveName}>Save</button>
                                    <button onClick={cancel}>Cancel</button>
                                </div> */}
                            </>:
                            <>
                                <p>{screenshot.name}</p>
                                <button onClick={()=>setEditName(true)}>Change Name</button>
                            </>
                            }
                        </div>
                    </div>

                    {/* <p>{screenshot.}</p> */}
                </div>
            </div>
        </>
    )
}