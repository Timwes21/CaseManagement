export interface Vehicle {
    id: string,
    caseId:string,
    tag: string,
    make: string,
    model: string,
    color: string,
    year: number
}

export interface Case {
    id: string,
    caseInfo: CaseInfo,
    caseParticipants: CaseParticipants[],
    videos: Video[],
    notes: NoteStructured[],
    screenshots: Screenshot[]
}

export interface Notes{
    id: string
    dateTime: string,
    entry: string,
    screenshotId: string
}

export interface Address{
    street: string,
    state: string,
    zip: string,
    city: string,
    unit: string | null,
}

export interface AddressField {    
    address: Address,
    relationship: string
}

export interface Person {
    id: string,
    firstName: string,
    lastName: string,
    dob: string | null,
    gender: string | null,
    vehicles: Vehicle[] | null,
    addresses: AddressField[]
}

export interface CaseParticipants {    
    role: string,
    person: Person
}

export interface Video{
    id: string,
    filename: string,
    recordTime: string,
    storageKey: string
}

export interface Screenshot{
    id: string,
    videoId: string | null,
    name: string
}

export interface CaseInfo{
    number: string,
    description: string,
    createdAt: string,
    status: string,
    caseType: string,
}

export interface NoteStructured{
    date: string,
    entries: NoteEntry[]
}


export interface NoteEntry{
    id: string,
    dateTime: string,
    entry: string,
    screenshotId: string
}
