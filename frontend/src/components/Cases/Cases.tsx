import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import NewCaseForm, { type NewCase } from "./NewCaseForm";
import Case from "./Case/Case";
import type { CaseInfo } from "../../dataModels";
import api from "../../Services";





export function Cases(){
    const [showCase, setShowCase] = useState(false);
    const [newCase, setNewCase] = useState(false);
    const [cases, setCases] = useState<CaseInfo[]>([]);
    const [caseChosen, setCaseChosen] = useState<CaseInfo>();
    useEffect(()=>{

        
        fetch(api.getCases)
        .then(response=>response.json())
        .then(data=>{
            console.log(data);
            
            setCases(data);
        })
        // const getCases = () => {
        // }
    }, [])



    return (
        <section className="cases-page">
            <h1>Cases</h1>
            <nav>
                <Link to='/cases'>Cases</Link>
                <Link to='/vidoes'>Video Library</Link>
                <Link to='/settings'>Settings</Link>
            </nav>

            {newCase? <NewCaseForm onClose={()=>setNewCase(false)}/>:<>
            {showCase && <Case goBack={()=>setShowCase(prev=>!prev)} caseId={caseChosen.id}/>}

            {!showCase && <>
            <div className="search">
                <input type="search" />
                <button>Search</button>
                <button className="new-case-button" onClick={()=>setNewCase(prev=>!prev)}>+ New Case</button>
            </div>

            <div className="case-sections">
                <button>All</button>
                <button>Active</button>
                <button>Closed</button>
            </div>

            <div className="cases-list">
                {cases.map(caseObject=>(
                    <div onClick={()=>{
                        setShowCase(prev=>!prev)
                        setCaseChosen(caseObject);
                        }} className="case">
                        <div className="case-info">
                            <p>Case {caseObject.number}</p>
                            <p>{caseObject.firstName} {caseObject.lastName}</p>
                        </div>
                        <div className={`status ${caseObject.status == "Active"? "red": "green"}`}>{caseObject.status[0].toUpperCase() + caseObject.status.slice(1)}</div>
                    </div>
                ))}
            </div>
                </>
    
            }
            </>}
        </section>
    )
}