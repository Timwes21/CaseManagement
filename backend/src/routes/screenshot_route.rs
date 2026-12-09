use std::{format, io, path, process::Stdio};
use tokio::{io::AsyncWriteExt, process::Command, fs::{self, File}};
use tower::ServiceExt;
use std::{future::Future, print, println, str::FromStr};
use axum::{Json, body::{Body, Bytes}, extract::{Multipart, Path, Request, State}, http::{StatusCode, header}, response::{IntoResponse, Response}};
use sqlx::{PgPool, postgres::PgRow};
use uuid::Uuid;
use crate::DataModels::{Case, CaseInfo, Notes, Screenshot, Video};
use serde::{Deserialize, Serialize};



#[axum::debug_handler]
pub async fn save_screenshot(
    State(pool): State<PgPool>, 
    Path((case_id, video_id, video_name)): Path<(uuid::Uuid, uuid::Uuid, String)>, 
    mut multipart: Multipart)
    ->Result<Json<Screenshot>, (StatusCode, String)>{
    println!("in save screenshot");


    while let Some(mut screenshot) = multipart
        .next_field()
        .await
        .map_err(|e| {
            println!("error: {}", e);
            (StatusCode::BAD_REQUEST, e.to_string())
        })? {
            let directory = format!("{case_id}/screenshots");
            fs::create_dir_all(&directory).await.map_err(|e|(StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
            let screenshot_id = uuid::Uuid::new_v4();
            let filename = format!("{}.jpg", &screenshot_id);
            let storage_key = format!("{}/{}", &directory, &filename);
            let mut file = File::create(&storage_key)
                .await
                .map_err(|e| {
                    println!("{}", e);
                    (StatusCode::INTERNAL_SERVER_ERROR, e.to_string())
                })?;


            while let Some(chunk) = screenshot.chunk().await.map_err(|e|(StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))? {
                &file.write_all(&chunk).await.map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
            };

            let sql_query = include_str!("sql_commands/save_screenshot.sql");
            sqlx::query(sql_query)
                .bind(&screenshot_id)
                .bind(case_id)
                .bind(&video_id)
                .bind(&video_name)
                .execute(&pool)
                .await.map_err(|e| {
                    println!("error in save screenshot: {}", e);
                    (StatusCode::INTERNAL_SERVER_ERROR, e.to_string())})?;
            
            let screenshot = Screenshot{id: screenshot_id, video_id: Some(video_id), name:video_name};
            return Ok(Json(screenshot));
        }

        Err((StatusCode::INTERNAL_SERVER_ERROR, "no blob was found".to_string()))

}



pub async fn get_screenshot(Path((case_id, screenshot_id)): Path<(uuid::Uuid, uuid::Uuid)>)->Result<impl IntoResponse, (StatusCode, String)>{
    println!("here in th");
    let bytes = fs::read(format!("{case_id}/screenshots/{screenshot_id}.jpg")).await
    .map_err(|e| {
        println!("{}", e);
        (StatusCode::NOT_FOUND, e.to_string())
    })?;

    Ok((
        [(header::CONTENT_TYPE, "image/jpeg")],
        bytes
    ))
}

#[derive(Deserialize, sqlx::FromRow, Serialize, Debug)]
pub struct VideoScreenshot {
    id: uuid::Uuid
}

pub async fn get_video_screenshot_list(State(pool): State<PgPool>, Path(video_id): Path<uuid::Uuid>)->Result<Json<Vec<VideoScreenshot>>, (StatusCode, String)>{
    let sql_query = include_str!("sql_commands/get_video_screenshot_list.sql");
    let screenshots = sqlx::query_as::<_, VideoScreenshot>(sql_query)
    .bind(&video_id)
    .fetch_all(&pool)
    .await.map_err(|e| {
        println!("error with getting screenshots: {}", e);
        (StatusCode::INTERNAL_SERVER_ERROR, e.to_string())})?;


    Ok(Json(screenshots))

}

