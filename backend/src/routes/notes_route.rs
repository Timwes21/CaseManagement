use serde::{Deserialize, Serialize};
use uuid::Uuid;
use axum::{Json, extract::{Path, State}, http::StatusCode};
use sqlx::{PgPool, postgres::PgRow};
use crate::DataModels::{Notes};


#[derive(Deserialize, Serialize, Debug)]
pub struct NoteId{
    #[serde(rename="noteId")]
    note_id: Uuid,
}        

#[axum::debug_handler]
pub async fn create_note(State(pool): State<PgPool>, Path(id): Path<uuid::Uuid>, Json(notes): Json<Notes>)->Result<Json<NoteId>, StatusCode>{
    println!("in create note");
    let note_id: Uuid = sqlx::query_scalar(
            r#"
            INSERT INTO notes (case_id, date_time, entry, screenshot_id)
            VALUES ($1, $2, $3, $4)
            RETURNING id
            "#
        )
        .bind(&id)
        .bind(notes.date_time)
        .bind(notes.entry)
        .bind(notes.screenshot_id)
        .fetch_one(&pool)
        .await.map_err(|e| {
            println!("error in create-note {}", e);
            StatusCode::INTERNAL_SERVER_ERROR})?;

        
        Ok(Json(NoteId { note_id }))
}

#[axum::debug_handler]
pub async fn delete_note(State(pool): State<PgPool>, Path(note_id): Path<uuid::Uuid>)->Result<StatusCode, StatusCode>{
    println!("in create note");
    let sql_query = include_str!("sql_commands/delete_note.sql");
    sqlx::query(sql_query)
        .bind(note_id)
        .execute(&pool)
        .await.map_err(|e| {
            println!("error in create-note {}", e);
            StatusCode::INTERNAL_SERVER_ERROR})?;

        
        Ok(StatusCode::ACCEPTED)
}


#[derive(Deserialize, Serialize, Debug)]
pub struct EditNotesPayload {
    entry: String
}


#[axum::debug_handler]
pub async fn edit_note(
    State(pool): State<PgPool>, 
    Path(note_id): Path<uuid::Uuid>, 
    Json(payload): Json<EditNotesPayload>
)->Result<StatusCode, StatusCode>{
    println!("in edit note");
    let sql_query = include_str!("sql_commands/edit_note.sql");
    sqlx::query(sql_query)
        .bind(payload.entry)
        .bind(note_id)
        .execute(&pool)
        .await.map_err(|e| {
            println!("error in create-note {}", e);
            StatusCode::INTERNAL_SERVER_ERROR})?;

        
        Ok(StatusCode::ACCEPTED)
}

