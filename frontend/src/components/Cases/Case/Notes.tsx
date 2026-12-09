import { useEffect, useState } from "react";
import type { Notes, Screenshot } from "../../../dataModels";
import Note from "./Note";
import NewNoteForm from "./NewNoteForm";

type Props = {

    notes: Notes[],
    screenshots: Screenshot[],
    addNotes: (newNote: Notes) => void,
    editNoteEntry: (entry: string, noteId: string) => void,
    deleteNote: (id: string) => void
    caseId: string
}


export default function CaseNotes({notes, screenshots, addNotes, editNoteEntry, caseId, deleteNote}: Props){
    const [addingNote, setAddingNote] = useState(false);

    useEffect(()=>{
        console.log(caseId);
        
    }, [])

    const presentDate = (date: string, index)=>{
        const currentDateObj = new Date(date);

        console.log("made it");
        
        
        const currentDateStr = currentDateObj.toLocaleString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        })
        const prevNote = notes[index]?.dateTime;
        if (prevNote === undefined) {
            return (<>
            <p>{currentDateStr}</p>
        </>)
        }
        const prevDateObj = new Date(notes[index].dateTime);
        const prevDateStr = prevDateObj.toLocaleString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        })

        if (prevDateStr === currentDateStr) return


        

        return (<>
            <p>{currentDateStr}</p>
        </>)
    }


    
    const notesList = (
        <>
            <div className="case-notes-buttons">
                <button>Generate Report</button>
                <button onClick={()=>setAddingNote(prev=>!prev)}>+Add Note</button>
            </div>
            {notes.map((note, index)=>(
                <>
                {presentDate(note.dateTime, index-1)}
                <Note caseId={caseId} deleteNote={deleteNote} editNoteEntry={editNoteEntry} note={note}/>
                {/* <hr /> */}
                </>
            ))}
        </>
    )

    



    return (
    <div className="case-notes">
       {addingNote?<NewNoteForm 
                    screenshots={screenshots}
                    caseId={caseId}
                    addNotes={addNotes}
                    setAddingNote={setAddingNote}/> : notesList}
    </div>);


}