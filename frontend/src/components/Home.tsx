import { useEffect, useState } from "react"
import { Link } from "react-router-dom"

interface Case {
    id: number,
    number: string,
    subject?: string,
    description?: string,
    createdAt: string,
    status: "Active" | "Closed"
}



export function Home(){
    const [cases, setCases] = useState<Case[]>([]);

    const fakeCases: Case[] =[
        {
            id: 32878,
            number: 'FL-10467',
            subject: 'John Stubeck',
            createdAt: '10/22/2026',
            status: "Closed"

        },
        {
            id: 32878,
            number: 'FL-10467',
            subject: 'John Stubeck',
            createdAt: '10/22/2026',
            status: "Closed"
        },
        {
            id: 32878,
            number: 'FL-10467',
            subject: 'John Stubeck',
            createdAt: '10/22/2026',
            status: "Closed"
        },
        {
            id: 32878,
            number: 'FL-10467',
            subject: 'John Stubeck',
            createdAt: '10/22/2026',
            status: "Closed"
        },
    ]

    useEffect(()=>{

    })




    return (
        <>
            <h1>Case Manager</h1>
            <nav>
                <Link to='/cases'>Cases</Link>
                <Link to='/vidoes'>Video Library</Link>
                <Link to='/settings'>Settings</Link>
            </nav>

            <main className="dashboard">
                
                <div className="stats">
                    <div className="active-cases">
                        <h3>12</h3>
                        <p>Active Cases</p>
                    </div>
                    <div className="videos">
                        <h3>13</h3>
                        <p>Videos</p>
                    </div>
                </div>

                <div className="recent-cases">
                    <h2><b>Recent Cases</b></h2>
                    <div className="cases-list">
                        {fakeCases.map(caseObject=>(
                            <div className="case">
                                <div className="case-info">
                                    <p>Case {caseObject.number}</p>
                                    <p>{caseObject.subject}</p>
                                </div>
                                <div className="status">{caseObject.status}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        </>
    )
}