import { useEffect, useState } from "react";
import type { NoteEntry, Notes, NoteStructured } from "../../../dataModels";
import api from "../../../Services";
import { Pencil, Trash, Check, X, Image, ImageIcon } from "lucide-react";

type Props = {
    caseId: string,
    note: NoteEntry,
    editNoteEntry,
    deleteNote
}

export default function Note({caseId, note, editNoteEntry, deleteNote}: Props){
    const [entryField, setEntryField] = useState(note.entry);
    const [message, setMessage] = useState("");
    const [imageShowing, setImageShowing] = useState(false);
    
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
        <div className="note-con">
            <div className="note">
                <div className="time">{presentTime()}</div>
                {/* <img src={api.displayScreenshot(caseId, note.screenshotId)} alt="" /> */}
                {editNote?
                <div className="edit-entry">
                    <textarea value={entryField} onChange={e=>setEntryField(e.target.value)}></textarea>
                    {/* <p>{message}</p> */}
                    <div className="edit-note-buttons">

                        <button id="x" onClick={()=>setEditNote(false)}>
                            <X size={25}/>
                        </button>
                        <button id="check" onClick={save}>
                            <Check size={25}/>
                        </button>
                    </div>
                </div>:
                <div className="entry">
                    <p className="info">{note.entry}</p>
                    <div className="note-buttons">
                        {note.screenshotId && <>
                            <button onClick={()=>setImageShowing(!imageShowing)}>
                                <Image size={16}/>
                            </button>
                        </>}
                        <button onClick={()=>setEditNote(true)}>

                            <Pencil size={16}/>
                        </button>
                        <button onClick={deleteFunction}>
                            <Trash size={16}/>
                        </button>
                    </div>
                </div>}
            </div>
            {imageShowing &&
            <div className="img-con">
                <img src={api.displayScreenshot(caseId, note.screenshotId)} alt="" />
            </div>
            }
        </div>
    )
}