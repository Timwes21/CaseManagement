import { useEffect, useState } from "react";
import type { Notes } from "../../../dataModels";
import api from "../../../Services";

type Props = {
    caseId: string,
    note: Notes,
    editNoteEntry,
    deleteNote
}

export default function Note({caseId, note, editNoteEntry, deleteNote}: Props){
    const [entryField, setEntryField] = useState(note.entry);
    const [message, setMessage] = useState("");
    
    const deleteFunction = () => {
        deleteNote(note.id);
        fetch(api.deleteNote(note.id))
            .then(response=>response.json())
            .then(data=>{
                console.log(data);
            })
            .catch(err=>console.log(err))
    }

    useEffect(()=>{
        console.log(caseId, note);
        
    }, [])

    const presentTime = () => {

        return new Date(note.dateTime).toLocaleString("en-US", {
            hour: "numeric",
            minute: "2-digit"
        })
    }

    const save = () => {
        console.log(note);
        
        const entryFieldTrimmed = entryField.trim();
        if (entryFieldTrimmed === ""){
            console.log("field is empty");
            setMessage("field must not be empty");
            return;
        }

        if (entryFieldTrimmed !== note.entry){
            editNoteEntry(entryField, note.id);
            
            fetch(api.editNote(note.id),
                {
                    method: "POST",
                    headers: {"Content-Type": "application/json"},
                    body: JSON.stringify({entry: entryField})
                }
            )
            .then(response=>{
                console.log(response);
                
            })
        }
        setEditNote(false);
    }



    const [editNote, setEditNote] = useState(false);
    return (
        <>
        <div className="note">
            <div className="time">{presentTime()}</div>
            {/* <img src={api.displayScreenshot(caseId, note.screenshotId)} alt="" /> */}
            {editNote?
            <>
                <textarea value={entryField} onChange={e=>setEntryField(e.target.value)}></textarea>
                <p>{message}</p>
                <button onClick={()=>setEditNote(false)}>Cancel</button>
                <button onClick={save}>Save</button>
            </>:
            <>
                <p className="info">{note.entry}</p>
                <div className="note-buttons">
                    <button onClick={deleteFunction}>Delete</button>
                    <button onClick={()=>setEditNote(true)}>Edit</button>
                </div>
            </>}
        </div>
        </>
    )
}