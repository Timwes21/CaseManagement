use serde::{Deserialize, Serialize};
use uuid::Uuid;
use chrono::{NaiveDate, DateTime, Utc};

#[derive(Deserialize, sqlx::FromRow, Serialize, Debug)]
pub struct Case{
    #[serde(rename="caseInfo")]
    pub case_info: CaseInfo,
    // case_participants: Vec<CaseParticipants>,
    pub videos: Vec<Video>,
    pub notes: Vec<NoteStructured>,
    pub screenshots: Vec<Screenshot>
}

#[derive(Deserialize, sqlx::FromRow, Serialize, Debug)]
pub struct Screenshot {
    pub id: uuid::Uuid,
    #[serde(default)]
    #[serde(rename="videoId")]
    pub video_id: Option<uuid::Uuid>,
    pub name: String
}

#[derive(serde::Serialize, sqlx::FromRow, std::fmt::Debug, Deserialize)]
pub struct Video{
    pub id: uuid::Uuid,
    pub filename: String,
    #[serde(rename="storageKey")]
    pub storage_key: String,
    #[serde(rename="recordTime")]
    pub record_time: Option<DateTime<Utc>>
}



#[derive(Deserialize, sqlx::FromRow, Serialize, Debug)]
pub struct CaseInfo {
    number: String,
    description: String,
    #[serde(rename="createdAt")]
    created_at: DateTime<Utc>,
    status: String,
    #[serde(rename="caseType")]
    case_type: String,
}


#[derive(Deserialize, sqlx::FromRow, Serialize, Debug)]
pub struct Notes{
    #[serde(default)]
    id: Option<Uuid>,
    #[serde(rename="dateTime")]
    pub date_time: DateTime<Utc>,
    pub entry: String,
    #[serde(rename="screenshotId")]
    pub screenshot_id: Option<Uuid>
}

struct CaseParticipants {
    role: String,
    // person: Person
}

// struct Person {
//     id: String,
//     firstName: string,
//     lastName: string,
//     dob: string | null,
//     gender: string | null,
//     vehicles: Vehicle[] | null,
//     addresses: AddressField[]
// }


#[derive(Deserialize, sqlx::FromRow, Serialize, Debug, sqlx::Type)]
pub struct NoteStructured{
    date: String,
    #[sqlx(json)]
    entries: Vec<NoteEntry>
}


#[derive(Deserialize, sqlx::FromRow, Serialize, Debug, sqlx::Type)]
#[serde(rename_all="camelCase")]
pub struct NoteEntry{
    pub id: uuid::Uuid,
    #[serde(alias="date_time")]
    pub date_time: DateTime<Utc>,
    pub entry: String,
    #[serde(alias="screenshot_id")]
    pub screenshot_id: Option<uuid::Uuid>
}
