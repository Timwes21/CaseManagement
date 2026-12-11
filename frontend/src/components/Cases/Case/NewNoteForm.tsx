import { useState } from "react";
import type { Notes, NoteStructured, Screenshot } from "../../../dataModels";
import api from "../../../Services";
const API_URL = import.meta.env.VITE_API_URL;

interface NoteForm {
    dateTime: string,
    entry: string
}

type Props = {
    caseId: string,
    screenshots: Screenshot[],
    addNotes: (newNote: NoteStructured) => void,
    setAddingNote: React.Dispatch<React.SetStateAction<boolean>>
}


export default function NewNoteForm({caseId, screenshots, addNotes, setAddingNote}: Props){
    const [message, setMessage] = useState("");
    const [entryEmpty, setEntryEmpty] = useState(false);
    const [dateEmpty, setDateEmpty] = useState(false);
    const [noteForm, setNoteForm] = useState<NoteForm>({
        dateTime: "",
        entry: ""
    });
    const [screenshotSelected, setScreenshotSelected] = useState<Screenshot>();
    
    const submit = (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        
            if (!noteForm.dateTime){
                setDateEmpty(true);
            }
            if (!noteForm.entry.trim()){
                setEntryEmpty(true);
            }
            if (!noteForm.dateTime || !noteForm.entry.trim()){
                setMessage("Fields must not be empty");
                return;
            }
            console.log(noteForm.dateTime);
            
            const payload = {
                dateTime: new Date(noteForm.dateTime).toISOString(),
                entry: noteForm.entry,
                screenshotId: screenshotSelected?.id
            }
            fetch(api.createNote(caseId), {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(payload)
            })
            .then(response=>response.json())
            .then(data=>{
                data.noteId
                // addNotes(

                //     {
                //         date: noteForm.dateTime
                //         entries: []
                //         id: data.noteId,
                //         // ...payload
                //     }
                // )
                setAddingNote(false);
            })
    }

    const setClicked = (screenshot: Screenshot) => () => {
        setScreenshotSelected(screenshot);
    }
    
    
    return (
        <form className="add-note-form" action="" onSubmit={submit}>
            <div className="note-form-buttons">
                <button type="button" onClick={()=>setAddingNote(prev=>!prev)}>Back</button>
                <button type="submit">Submit</button>
            </div>
            <p>{message}</p>

            <div className="field">
                <label htmlFor="">Date</label>
                <input style={{borderColor: dateEmpty? "red":"white"}} onChange={e=>{
                    setNoteForm(prev=>({
                        ...prev,
                        dateTime: e.target.value
                    }))
                }} className="note-date-time-entry" type="datetime-local" />
            </div>
            <div className="field">
                <label htmlFor="">Entry</label>
                <textarea style={{borderColor: entryEmpty? "red":"white"}} onChange={e=>{
                    setNoteForm(prev=>({
                        ...prev,
                        entry: e.target.value
                    }))
                }} name="" id=""></textarea>
            </div>
            <div style={{width: "100%"}} className="field">
                <label htmlFor="">Photo(Optional)</label>

                <div className="screenshot-list">


                    {screenshots.map(screenshot=>(
                        <div onClick={setClicked(screenshot)} key={screenshot.id} className={`screenshot ${screenshotSelected?.id == screenshot.id? "selected": ""}`}>
                            <img src={api.displayScreenshot(caseId, screenshot.id)} alt="" />
                            <p>{screenshot.name}</p>
                        </div>
                    ))}
                </div>
            </div>
        </form>
    )
}