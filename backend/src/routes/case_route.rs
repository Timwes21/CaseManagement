use std::{future::Future, print, println, str::FromStr};
use axum::{Json, extract::{Path, State}, http::StatusCode};
use sqlx::{PgPool, postgres::PgRow};
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use chrono::{NaiveDate, DateTime, Utc};
use crate::DataModels::{CaseInfo, Case, Notes, Video, Screenshot, NoteStructured};

#[derive(Debug, serde::Serialize, Deserialize)]
struct CreateCaseInfo{
    number: String,
    description: String,
    status: String,
    #[serde(rename="caseType")]
    case_type: String
}

#[derive(Debug, serde::Serialize, Deserialize)]
struct Person {
    #[serde(rename="firstName")]
    first_name: String,
    #[serde(rename="lastName")]
    last_name: String,
    dob: String,
    gender: String,
}

#[derive(Debug, serde::Serialize, Deserialize)]
struct Car {
    #[serde(default)]
    make: Option<String>,
    #[serde(default)]
    model: Option<String>,
    #[serde(default)]
    tag: Option<String>,
    #[serde(default)]
    year: Option<String>,
    #[serde(default)]
    color: Option<String>,
}

#[derive(Debug, serde::Serialize, Deserialize)]
struct Address {
    #[serde(default)]
    street: Option<String>,
    #[serde(default)]
    city: Option<String>,
    #[serde(default)]
    zip: Option<String>,
    #[serde(default)]
    state: Option<String>,
    #[serde(default)]
    unit: Option<String>,
    #[serde(rename="addressRelationship")]
    #[serde(default)]
    address_relationship: Option<String>
} 

#[derive(Debug, serde::Serialize, Deserialize)]
pub struct CreateCase{
    case: CreateCaseInfo,
    subject: Person,
    #[serde(default)]
    car: Option<Car>,
    #[serde(default)]
    address: Option<Address>
}

#[derive(serde::Serialize, sqlx::FromRow, std::fmt::Debug)]
pub struct CaseRow {
    id: uuid::Uuid,
    number: String,
    status: String,
    #[serde(rename="createdAt")]
    created_at: DateTime<Utc>,
    #[serde(rename="firstName")]
    first_name: String,
    #[serde(rename="lastName")]
    last_name: String,
    #[serde(rename="caseType")]
    case_type: String,
}

pub async fn add_case(State(pool): State<PgPool>, Json(create_case): Json<CreateCase>) -> Result<StatusCode, StatusCode>{
    println!("In case/create-case route");


    let subject_date_of_birth = NaiveDate::parse_from_str(&create_case.subject.dob, "%Y-%m-%d").map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    
    let case_id: Uuid = sqlx::query_scalar(
        r#"
        INSERT INTO cases (number, description, status, case_type)
        VALUES ($1, $2, $3, $4)
        RETURNING id
        "#
    )
    .bind(&create_case.case.number)
    .bind(&create_case.case.description)
    .bind(&create_case.case.status)
    .bind(&create_case.case.case_type)
    .fetch_one(&pool)
    .await.map_err(|e| {
        println!("line 96: {}", e);
        StatusCode::INTERNAL_SERVER_ERROR})?;


    let person_id: Uuid = sqlx::query_scalar(
        r#"
        INSERT INTO people (first_name, last_name, dob)
        VALUES ($1, $2, $3)
        RETURNING id
        "#
    )
    .bind(&create_case.subject.first_name)
    .bind(&create_case.subject.last_name)
    .bind(subject_date_of_birth)
    .fetch_one(&pool)
    .await.map_err(|e| {
        println!("line 112: {}", e);
        StatusCode::INTERNAL_SERVER_ERROR})?;

    sqlx::query(
        r#"
        INSERT INTO case_participants (case_id, person_id, role)
        VALUES ($1, $2, $3)
        "#
    )
    .bind(&case_id)
    .bind(&person_id)
    .bind("subject")
    .execute(&pool)
    .await.map_err(|e| {
        println!("line 126: {}", e);
        StatusCode::INTERNAL_SERVER_ERROR})?;


    // OPTIONAL PARTS //

    if let Some(car) = create_case.car {
        
        let vehicle_id: Uuid = sqlx::query_scalar(
            r#"
            INSERT INTO vehicles (case_id, make, model, year, tag, color)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING id
            "#
        )
        .bind(&case_id)
        .bind(car.make.as_deref())
        .bind(car.model.as_deref())
        .bind(car.year.as_deref())
        .bind(car.tag.as_deref())
        .bind(car.color.as_deref())
        .fetch_one(&pool)
        .await.map_err(|e| {
            println!("line 143: {}", e);
            StatusCode::INTERNAL_SERVER_ERROR})?;
    
        sqlx::query(
            r#"
            INSERT INTO vehicle_owners (person_id, vehicle_id)
            VALUES ($1, $2)
            "#
        )
        .bind(&person_id)
        .bind(&vehicle_id)
        .execute(&pool)
        .await.map_err(|e| {
            println!("line 156: {}", e);
            StatusCode::INTERNAL_SERVER_ERROR})?;
    
        if let Some(address) = create_case.address {
        
            let address_id: Uuid = sqlx::query_scalar(
                r#"
                INSERT INTO addresses (street, unit, city, state, zip)
                VALUES ($1, $2, $3, $4, $5, $6)
                RETURNING id
                "#
            )
            .bind(&case_id)
            .bind(address.street)
            .bind(address.unit)
            .bind(address.city)
            .bind(address.state)
            .bind(address.zip)
            .fetch_one(&pool)
            .await.map_err(|e| {
                println!("line 176: {}", e);
                StatusCode::INTERNAL_SERVER_ERROR})?;
                
            
            sqlx::query(
                r#"
                INSERT INTO case_addresses (case_id, person_id, address_id)
                VALUES ($1, $2, $3)
                "#
            )
            .bind(case_id)
            .bind(person_id)
            .bind(address_id)
            .execute(&pool)
            .await.map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;
        }


    }

    



    Ok(StatusCode::ACCEPTED)


}

#[axum::debug_handler]
pub async fn get_cases(State(pool): State<PgPool>)->Result<Json<Vec<CaseRow>>, StatusCode>{
    println!("made it to get-cases");
    let sql_query = include_str!("sql_commands/get_cases.sql");

    let query_res = sqlx::query_as::<_, CaseRow>(sql_query)
    .fetch_all(&pool)
    .await.map_err(|e| {
        println!("line 229: {}", e);
        StatusCode::INTERNAL_SERVER_ERROR})?;

    Ok(Json(query_res))
}


#[axum::debug_handler]
pub async fn get_case(State(pool): State<PgPool>, Path(id): Path<uuid::Uuid>)->Result<Json<Case>, StatusCode>{
    println!("made it to get-case");
    let case_info_query = include_str!("sql_commands/get_case.sql");
    let notes_query = include_str!("sql_commands/get_notes_structured.sql");
    let videos_query = include_str!("sql_commands/get_videos_list.sql");
    let screenshots_query = include_str!("sql_commands/get_screenshot.sql");



    let case_info = sqlx::query_as::<_, CaseInfo>(case_info_query)
    .bind(&id)
    .fetch_one(&pool)
    .await.map_err(|e| {
        println!("{}", e);
        StatusCode::INTERNAL_SERVER_ERROR})?;

    let notes = sqlx::query_as::<_, NoteStructured>(notes_query)
    .bind(&id)
    .fetch_all(&pool)
    .await.map_err(|e| {
        println!("{}", e);
        StatusCode::INTERNAL_SERVER_ERROR})?;



    let videos = sqlx::query_as::<_, Video>(videos_query)
    .bind(&id)
    .fetch_all(&pool)
    .await.map_err(|e| {
        println!("{}", e);
        StatusCode::INTERNAL_SERVER_ERROR})?;

    let screenshots = sqlx::query_as::<_, Screenshot>(screenshots_query)
    .bind(&id)
    .fetch_all(&pool)
    .await.map_err(|e| {
        println!("error with getting screenshots: {}", e);
        StatusCode::INTERNAL_SERVER_ERROR})?;

    
    

    let case= Case{
        case_info,
        notes,
        videos,
        screenshots
    };



    Ok(Json(case))

}

