import { useEffect, useState } from "react";
import Videos from "./Videos";
import CaseOverview from "./Overview";
import CaseNotes from "./Notes";
import Screenshots from "./Screenshots";
import Subject from "./Subject";
import type { Case, Notes, NoteStructured, Video } from "../../../dataModels";
import api from "../../../Services";
import type { CaseInfo, CaseParticipants } from "../../../dataModels";
import Addresses from "./Addresses";
// import type { Video } from "../../../DataModels/Video";
const API_URL = import.meta.env.VITE_API_URL;

type Props = {
    goBack: () => void,
    caseId: string, 
}

// interface CaseInfo {
//     overview: {
//         subjectName: string,
//         description: string,
//         createdAt: string,
//         caseType: string
//     }
// }

type Section = "overview" | "subject" | "videos" | "notes" | "screenshots" | "vehicles" | "addresses";

// class CaseObject {
//     id: string
//     caseInfo: CaseInfo
//     caseParticipants: CaseParticipants[]
//     videos: Video[]
//     notes: [],
//     screenshots: []
// }

export default function Case({goBack, caseId}: Props){
    const [caseSection, setCaseSection] = useState<Section>("overview");
    const [sectionsSelected, setSectionsSelected] = useState<string[]>(["overview"])
    const [caseSelected, setCaseSelected] = useState<Case>(
        {
        id: caseId,
        caseInfo: {
            number: "",
            description: "",
            createdAt: "",
            status: "",
            caseType: "",
        },
        caseParticipants: [],
        videos: [],
        notes: [],
        screenshots: []
    });

    useEffect(()=>{        
        fetch(`${API_URL}/case/${caseId}`)
            
            .then(response=>response.json())
            .then(data=>{
                // const {id, caseInfo, videos, notes, screenshots} = data;
                setCaseSelected(prev=>({...prev, ...data}));
            })
            .then(()=>{
                setCaseSection("overview")
            })
            .catch(err=>{
                console.log("error: ", err);
                
            })

            console.log(caseSelected.screenshots);
            
        
    }, [])


    const addScreenshot = (id: string, videoId: string, name: string) =>{
        const screenshot = {
            id,
            videoId,
            name
        }
        setCaseSelected(prev=>({...prev, screenshots: [...prev.screenshots, screenshot]}));
    }


    const addNotes = (newNote: NoteStructured) => {
        const newNotes = [...caseSelected.notes];
        // const 
        newNotes.push(newNote);
        const newNotesSorted = newNotes.toSorted((a, b)=>{
            return new Date(a.date).getTime() - new Date(b.date).getTime();
        })
        setCaseSelected(prev=>({...prev, notes: newNotesSorted}));
    }

    const deleteNote = (id: string, date: string) => {
        const notes = caseSelected.notes.map(day=>{
            if (day.date === date){
                day.entries.filter(entry=>entry.id !== id)
            }
            return day
        })

        setCaseSelected(prev=>(
            {...prev, 
                notes: [...notes]
            }));
    }

    const editNoteEntry = (date: string, text: string, noteId: string) => {
        const notes = caseSelected.notes.map(day=>{
            if (day.date === date){
                day.entries.map(entry=>{
                    if (entry.id == noteId){
                        entry.entry = text
                    }
                    return entry
                })
            }
            return day
        })

        
        setCaseSelected(prev=>(
            {...prev, 
                notes: [...notes]
            }));
    }

    

    const selectSection = (section: Section) => () => {
        setCaseSection(section);
    }

    const addToVideos = (video: Video) => {
        const newVideos = [...caseSelected.videos];
        newVideos.push(video);
        const newVideosSorted = newVideos.toSorted((a, b)=>{
            return new Date(a.recordTime).getTime() - new Date(b.recordTime).getTime()
        })
        setCaseSelected(prev=>({...prev, videos: newVideosSorted}));
    }

    const changeVideoName = (videoId: string, value: string) => {
        let newVideos = [...caseSelected.videos];
        newVideos = newVideos.map(video=>{
            if (video.id === videoId){
                video.filename = value
            }
            return video;
        })
        setCaseSelected(prev=>({...prev, videos: newVideos}))
        fetch(api.renameVideo(videoId), {
            method: "PATCH",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({name: value})
        })
    }

    

    const removeFromVideos = (id: string) => {
        let newVideos = caseSelected.videos;
        newVideos = newVideos.filter(video=>video.id !== id);
        setCaseSelected(prev=>({...prev, videos: [...newVideos]}))
    }



    return (
        <div className="case-info">
            <div className="case-buttons">
                <button className="back-button" onClick={goBack}>Back</button>
                <button className="delete-button">Delete Case</button>
            </div>
            <div className="case-header">
                    <h2>Case {caseSelected.caseInfo?.number}</h2>
                    <p>{caseSelected.caseInfo?.caseType}</p>

                {caseSelected?.caseInfo.status &&<div className={`status ${caseSelected?.caseInfo.status == "active"? "green": "red"}`}>{caseSelected.caseInfo.status[0].toUpperCase() + caseSelected?.caseInfo.status.slice(1)}</div>}
            </div>

            <div className="case-sections">
                <button className={`case-section-button ${caseSection == "overview"? "selected": ""}`} onClick={selectSection("overview")}>Overview</button>
                <button className={`case-section-button ${caseSection == "subject"? "selected": ""}`} onClick={selectSection("subject")}>Subject</button>
                <button className={`case-section-button ${caseSection == "videos"? "selected": ""}`} onClick={selectSection("videos")}>Videos</button>
                <button className={`case-section-button ${caseSection == "notes"? "selected": ""}`} onClick={()=>setCaseSection("notes")}>Notes</button>
                <button className={`case-section-button ${caseSection == "screenshots"? "selected": ""}`} onClick={selectSection("screenshots")}>Screenshots</button>
                <button className={`case-section-button ${caseSection == "vehicles"? "selected": ""}`} onClick={selectSection("vehicles")}>Vehicles</button>
                <button className={`case-section-button ${caseSection == "addresses"? "selected": ""}`} onClick={selectSection("addresses")}>Addresses</button>
            </div>

            
            {caseSection == "overview" && <CaseOverview caseSelected={caseSelected}/>}
            {caseSection == "notes" && <CaseNotes screenshots={caseSelected.screenshots} deleteNote={deleteNote} editNoteEntry={editNoteEntry} addNotes={addNotes} notes={caseSelected.notes} caseId={caseId}/>}
            {caseSection == "screenshots" && <Screenshots screenshots={caseSelected.screenshots} caseId={caseId}/>}
            {caseSection == "subject" && <Subject/>}
            {caseSection == "videos" && <Videos removeFromVideos={removeFromVideos} addScreenshot={addScreenshot} changeVideoName={changeVideoName} addToVideos={addToVideos} videos={caseSelected.videos} caseId={caseId}/>}
            {caseSection == "addresses" && <Addresses/>}


        </div>
    )
}
// [
// {
//     date: "2026-12-09",
//     entries: [
//             {
//                 "id": "1",
//                 "created_at": "2026-12-09T08:00:00-05:00",
//                 "note": "Surveillance initiated."
//             },
//             {
//                 "id": "2",
//                 "created_at": "2026-12-09T09:30:00-05:00",
//                 "note": "Subject exited residence."
//             }
//         ]
// },
//     date: "2026-12-09",
//     entries: [
//             {
//                 id: "1",
//                 created_at: "2026-12-09T08:00:00-05:00",
//                 note: "Surveillance initiated."
//             },
//             {
//                 id: "2",
//                 created_at: "2026-12-09T09:30:00-05:00",
//                 note: "Subject exited residence."
//             }
//         ]
// ]


    