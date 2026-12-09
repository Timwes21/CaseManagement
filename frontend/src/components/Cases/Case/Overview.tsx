import { useEffect, useState } from "react";
import type { Address, AddressField, Case, Person, Vehicle } from "../../../dataModels";

type Prop = {
    caseSelected: Case
}

export default function CaseOverview({caseSelected}: Prop) {
    const [subject, setSubject] = useState<Person>();
    const [subjectAddressField, setSubjectAddressField] = useState<AddressField | null>();

    useEffect(()=>{
        console.log(caseSelected);
        const possibleSubject = caseSelected.caseParticipants.find(person=> person.role == "subject")?.person;

        
        setSubject(possibleSubject)

        const addressField = possibleSubject?.addresses?.find(addressField=>addressField.relationship === "home");
        setSubjectAddressField(addressField);
    }, [])

    const showAddress = () =>{
        if (!subjectAddressField?.address) return
        

        const { street, city, zip, state, unit } = subjectAddressField.address;
        return `${street}, ${city}, ${zip}, ${state}, ${unit}`
        
    }

    const presentDate = (date: string)=>{
        return new Date(date).toLocaleString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit"
        })
    }




    return (
        <div className="case-rundown">
                {/* <button>Update</button> */}
                <div className="top-overview">

                    <div className="field">
                        <label htmlFor="">Subject</label>
                        <p>{`${subject}`}</p>
                    </div>
                    <div className="field">
                        <label htmlFor="">Date of Birth</label>
                        <p>{subject?.dob}</p>
                    </div>
                </div>
                <hr />
                <div className="field">
                    <label htmlFor="">Address</label>
                    <p>{showAddress()}</p>
                </div>
                <hr />
                <div className="field">
                    <label htmlFor="">Description</label>
                    <p>{caseSelected.caseInfo.description}</p>
                </div>
                <hr />
                <div className="field">
                    <label htmlFor="">Created At</label>
                    <p>{presentDate(caseSelected.caseInfo.createdAt)}</p>
                </div>
                
            </div>
    )
}