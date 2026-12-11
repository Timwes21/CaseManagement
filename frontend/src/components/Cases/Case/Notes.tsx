import { useEffect, useState } from "react";
import type { Notes, NoteStructured, Screenshot } from "../../../dataModels";
import Note from "./Note";
import NewNoteForm from "./NewNoteForm";

type Props = {

    notes: NoteStructured[],
    screenshots: Screenshot[],
    addNotes: (newNote: NoteStructured) => void,
    editNoteEntry: (date: string, entry: string, noteId: string) => void,
    deleteNote: (id: string, date: string) => void
    caseId: string
}


export default function CaseNotes({notes, screenshots, addNotes, editNoteEntry, caseId, deleteNote}: Props){
    const [addingNote, setAddingNote] = useState(false);
    const [days, setDays] = useState([]);
    const [dates, setDates] = useState({});
    const [report, setReport] = useState(false);

    useEffect(()=>{
        notes.map(note=>{
            setDays(prev=>{
                if (!prev.includes(note.date)){
                    return [...prev, note.date]
                }
                return prev
            })
        })
        
    }, [])

    

    const generateReport = (
        <form action="" className="generate-note-form">
            <div className="field">

            <label htmlFor="date">Date</label>
            <select name="date" id="">
                {days.map((day)=>(
                    <option value="">{day}</option>
                ))}
            </select>
                </div>
            <div className="field">
                <label htmlFor=""></label>
            </div>
        </form>
    )

    
    const notesList = (
        
        <>
            {report?generateReport:
            <>
                <div className="case-notes-buttons">
                    <button onClick={()=>setReport(true)}>Generate Report</button>
                    <button onClick={()=>setAddingNote(prev=>!prev)}>+Add Note</button>
                </div>
            
            {notes.map((day, index)=>(
                <>
                    <div className="date">
                        <h3>{day.date}</h3>
                        <span>Entries: {day.entries.length}</span>
                    </div>
                    {day.entries.map(entry=>(
                        <>
                        <Note caseId={caseId} deleteNote={deleteNote} editNoteEntry={editNoteEntry} note={entry}/>
                        </>
                    ))}
                </>
            ))}
            </>
            }
            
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