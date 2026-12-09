import { useState } from "react";
import { data } from "react-router-dom";
import api from "../../Services";

export interface NewCase {
        case: {
            number:      string,
            description: string,
            status:      "active" | "closed",
            caseType:    string,
        },
        subject: {
            firstName:     string,
            lastName:      string,
            dob:    string,
            gender: string,
        },
        car: {
            make:  string | null,
            model: string | null,
            tag:   string | null,
            year:  string | null,
            color: string | null,
        } | null,
        address: {
            street:              string | null,
            city:                string | null,
            zip:                 string | null,
            state:               string | null,
            unit:                string | null,
            addressRelationship: string | null
        } | null
    }

type Props = {
    onClose : () => void,
}

export default function NewCaseForm({onClose}: Props){
    const [caseFormInfo, setCaseFormInfo] = useState<NewCase>({
         case: {
            number:      "",
            description: "",
            status:      "active",
            caseType:    "",
        },
        subject: {
            firstName:     "",
            lastName:      "",
            dob:    "",
            gender: "",
        },
        car: {
            make:  "",
            model: "",
            tag:   "",
            year:  "",
            color: "",
        },
        address: {
            street:              "",
            city:                "",
            zip:                 "",
            state:               "",
            unit:                "",
            addressRelationship: ""
        }
    });
    const [message, setMessage] = useState<string>(" ");
    const submitCase = () => {
            let incompleteField = false;
            let dataCopy = {
                ...caseFormInfo,
                car: Object.fromEntries(Object.entries(caseFormInfo.car).filter(([_, value])=>value.trim() !== "")),
                address: Object.fromEntries(Object.entries(caseFormInfo.address).filter(([_, value])=>value.trim() !== ""))
                };
            console.log(caseFormInfo);
            Object.entries(caseFormInfo.case).forEach(([key, value])=>{
                if ("" == value.trim()){
                    console.log("one field one empty at least: case.", key);
                    
                    setMessage("All fields must be completed");
                    incompleteField = true;
                    return;
                }

            })

            if (incompleteField){return}

            Object.entries(caseFormInfo.subject).forEach(([key, value])=>{
                if ("" == value.trim()){
                    console.log("one field one empty at least in: subject.", key);
                    setMessage("All fields must be completed");
                    incompleteField = true;
                    return;
                }
            })

            if (incompleteField){return}

            if (!Object.keys(dataCopy.car).length){
                delete dataCopy.car;
                console.log(dataCopy);
            }

            if (!Object.keys(dataCopy.address).length){
                delete dataCopy.address;
                console.log(dataCopy);

            }

            console.log("made it to the end");
            
            setMessage("made it through")
            fetch(api.createCase, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(dataCopy)
            })
            .then(message=>{
                console.log(message);
            })
            .catch(err=>{
                console.log(err);
                
                setMessage("There was an error");
            })
        }
    
    
    const handleChange = (e, section: string) => {
        const { name, value } = e.target;
        console.log(name);
        
        // setCaseFormInfo(prev=>({...prev, [name]: value}))
        setCaseFormInfo(prev=>({...prev, [section]: {...prev[section], [name]: value}}))
        console.log(value);
        
    }

    return (
        <form onSubmit={e=>e.preventDefault()} className="new-case-form">
            <button type="button" onClick={onClose}>Back</button>

            <h2>Case Information</h2>
            
            <div className="case-form-section">

            <div className="field">
                <label htmlFor="number">Case Number</label>
                <input onChange={e=>handleChange(e, "case")} type="text" name="number"/>
            </div>

            <div className="field">
                <label htmlFor="caseType">Case Type</label>
                <input name="caseType" type="text" placeholder="Surveillance" onChange={e=>handleChange(e, "case")}/>
            </div>
            <div className="field desc">
                <label htmlFor="description">Description</label>
                <textarea name="description" onChange={e=>handleChange(e, "case")}/>
            </div>

            </div>
            <h2>Subject</h2>

            <div className="case-form-section">

                <div className="field">
                    <label htmlFor="firstName">First Name</label>
                    <input onChange={e=>handleChange(e, "subject")} type="text" name="firstName"/>
                </div>
                <div className="field">
                    <label htmlFor="lastName">Last Name</label>
                    <input onChange={e=>handleChange(e, "subject")} type="text" name="lastName"/>
                </div>

                <div className="field">
                    <label htmlFor="dob">Date of Birth</label>
                    <input onChange={e=>handleChange(e, "subject")} type="date" name="dob" />
                </div>

                <div className="field">
                    <label htmlFor="gender">Gender</label>
                    <select name="gender" id="" onChange={e=>handleChange(e, "subject")}>
                        <option value=""></option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                    </select>
                </div>

            </div>

            <h2>Subject Address</h2>
            <div className="case-form-section">

                <div className="field">
                    <label htmlFor="street">Street</label>
                    <input type="text" name="street" onChange={e=>handleChange(e, "address")}/>
                </div>

                <div className="field">
                    <label htmlFor="zip">Zip</label>
                    <input type="text" name="zip" onChange={e=>handleChange(e, "address")}/>
                </div>

                <div className="field">
                    <label htmlFor="state">State</label>
                    <input type="text" name="state" onChange={e=>handleChange(e, "address")}/>
                </div>

                <div className="field">
                    <label htmlFor="city">City</label>
                    <input type="text" name="city" onChange={e=>handleChange(e, "address")}/>
                </div>

                <div className="field">
                    <label htmlFor="unit">Unit</label>
                    <input type="text" name="unit" onChange={e=>handleChange(e, "address")}/>
                </div>

                <div className="field">
                    <label htmlFor="addressRelationship">Relationship to Address</label>
                    <input type="text" name="addressRelationship" onChange={e=>handleChange(e, "address")}/>
                </div>
            </div>

            <h2>Subject Vehicle</h2>
            <div className="case-form-section">

                <div className="field">
                    <label htmlFor="make">Make</label>
                    <input name="make" type="text" onChange={e=>handleChange(e, "car")}/>
                </div>

                <div className="field">
                    <label htmlFor="model">Model</label>
                    <input type="text" name="model" onChange={e=>handleChange(e, "car")}/>
                </div>
                <div className="field">
                    <label htmlFor="year">Year</label>
                    <input name="year" type="text" onChange={e=>handleChange(e, "car")}/>
                </div>

                <div className="field">
                    <label htmlFor="color">Color</label>
                    <input name="color" type="text" onChange={e=>handleChange(e, "car")}/>
                </div>

                <div className="field">
                    <label htmlFor="tag">Tag</label>
                    <input type="text" name="tag" onChange={e=>handleChange(e, "car")}/>
                </div>
            </div>

            <button type="submit" onClick={submitCase}>Submit</button>
            <p>{message}</p>
        </form>
    )
}