use std::{format, io, path, process::Stdio};
use postgres::types::Date;
use tokio::{io::AsyncWriteExt, process::Command, fs::{self, File}};
use tower::ServiceExt;
use std::{future::Future, print, println, str::FromStr};
use axum::{Json, body::{Body, Bytes}, extract::{Multipart, Path, Request, State}, http::{StatusCode, header}, response::{IntoResponse, Response}};
use sqlx::{PgPool, postgres::PgRow};
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use chrono::{NaiveDateTime, DateTime, Utc, TimeZone, Duration};
use crate::DataModels::{Case, CaseInfo, Notes, Screenshot, Video};

const STARTINGPATH:&str = "/";

async fn get_recording_time(path: &str,) -> Result<Option<String>, Box<dyn std::error::Error + Send + Sync>> {
    let output = Command::new("exiftool")
        .args(["-s3", "-DateTimeOriginal"])
        .arg(path)
        .output()
        .await?;

    if !output.status.success() {
        return Err(io::Error::other(
            String::from_utf8_lossy(&output.stderr).to_string()
        ).into());
    }

    let timestamp = String::from_utf8(output.stdout)?
        .trim()
        .to_string();

    if timestamp.is_empty() {
        return Ok(None);
    }

    Ok(Some(timestamp))
}


async fn save_frame(video_path: &str, thumbnail_path: &str)-> io::Result<()>{
    let output = Command::new("ffmpeg")
        .args([
            "-y", "-i", video_path,
            "-frames:v", "1",
            thumbnail_path
        ])
        .output().await?;

    if !output.status.success() {
        return Err(io::Error::other(
            String::from_utf8_lossy(&output.stderr).to_string()
        ));
    }
    
    Ok(())
}

async fn timestamp_video( storage_key: &str, timestamp_path: &str,recorded_at: Option<DateTime<Utc>>,
) -> Result<(), (StatusCode, String)> {

    let original_path = path::Path::new(storage_key);
    let output_path = path::Path::new(timestamp_path);

    // Convert the recording's start time to Unix seconds.
    if let Some(record_time) = recorded_at {
        println!("record time: {}", record_time);
        let offset = record_time + Duration::hours(1);
        let start = offset.timestamp();
        
        // FFmpeg adds each frame's elapsed time to this value.
        let filter = format!(
            r"setpts=PTS-STARTPTS,drawtext=text='%{{pts\:localtime\:{start}}}':x=20:y=20:fontsize=28:fontcolor=white:box=1:boxcolor=black@0.6"
        );
        
        let output = Command::new("ffmpeg")
            .env("TZ", "America/New_York")
            .args(["-y", "-i"])
            .arg(original_path)
            .args(["-map", "0:v:0", "-map", "0:a:0?"])
            .arg("-vf")
            .arg(&filter)
            .args([
                "-c:v", "libx264",
                "-preset", "fast",
                "-crf", "20",
                "-pix_fmt", "yuv420p",
                "-c:a", "aac",
                "-movflags", "+faststart",
            ])
            .arg(output_path)
            .output()
            .await
            .map_err(|e|{
                println!("{e}");
                (StatusCode::INTERNAL_SERVER_ERROR, e.to_string())
            })?;

        
        if !output.status.success() {
            let error_message = String::from_utf8_lossy(&output.stderr);
            eprintln!("timestamp was not successful{:?}", error_message);
            return Err((StatusCode::INTERNAL_SERVER_ERROR, "Timestamp was not successful".to_string()));
        }
        println!("sucess");

        Ok(())
    }
    else {
        println!("no time was recorded");
        return Err((StatusCode::NOT_FOUND, "No Time was recorded".to_string()));
    }

}

struct GetVideoPayload{
    video_data: Vec<u8>,
    video_name: String,
}


#[axum::debug_handler]
pub async fn save_video(State(pool): State<PgPool>, Path(id): Path<uuid::Uuid>, mut multipart: Multipart)
->Result<Json<Vec<Video>>, (StatusCode, String)>{
    println!("in Save video");

    let mut videos: Vec<Video>= Vec::new();

    while let Some(mut video) = multipart
        .next_field()
        .await
        .map_err(|e| {
            println!("error: {}", e);
            (StatusCode::BAD_REQUEST, e.to_string())
        })? {
            println!("filename: {:?}", &video.file_name().unwrap());
            let video_id = uuid::Uuid::new_v4();
            let directory = format!("{id}/videos/{video_id}");
            fs::create_dir_all(directory).await.map_err(|e|(StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;

            let path = format!("{id}/videos/{video_id}");
            let storage_key = format!("{path}/original.MTS");
            let storage_key_thumbnail = format!("{path}/thumbnail.jpg");
            let timestamp_path = format!("{path}/timestamped.mp4");
            let mut file = File::create(&storage_key)
                .await
                .map_err(|e| {
                    println!("{}", e);
                    (StatusCode::INTERNAL_SERVER_ERROR, e.to_string())
                })?;

            let filename = video.file_name().map(str::to_owned).ok_or((StatusCode::INTERNAL_SERVER_ERROR, "error".to_string()))?;

            let filename_split: Vec<&str> = filename.splitn(2, ".").collect();
            let name = filename_split[0];
            let filetype = filename_split[1];

            while let Some(chunk) = video.chunk().await.map_err(|e|(StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))? {
                &file.write_all(&chunk).await.map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
            }

            
            let record_time = get_recording_time(&storage_key)
                .await
                .map_err(|e| {
                    println!("{}", e);
                    (StatusCode::INTERNAL_SERVER_ERROR, e.to_string())
                }
            )?;

            
            file.flush().await.map_err(|e| {
                println!("error flushing {}", e);
                (StatusCode::INTERNAL_SERVER_ERROR, e.to_string())})?;
                
            let metadata = tokio::fs::metadata(&storage_key).await.unwrap();
            println!("{}", metadata.len());

            save_frame(&storage_key, &storage_key_thumbnail).await.map_err(|e| {
                println!("{}", e);
                (StatusCode::INTERNAL_SERVER_ERROR, e.to_string())
            })?;


            let record_time: Option<DateTime<Utc>> = match record_time {
                Some(date_time) => {
                    println!("date_time: {}", date_time);
                    // let date_time = date_time.split("-").;
                    let structured_date = DateTime::parse_from_str(&date_time.trim_end_matches(" DST"),  "%Y:%m:%d %H:%M:%S%:z")
                        .map_err(|e| {
                            println!("error parsing the recording time{}", e);
                            (StatusCode::INTERNAL_SERVER_ERROR, e.to_string())
                        })?;
                    Some(structured_date.to_utc())
                },
                None => None
            };

            timestamp_video(&storage_key, &timestamp_path, record_time).await?;
            
            
            let sql_query = include_str!("sql_commands/add_video.sql");
            sqlx::query(sql_query)
                .bind(&video_id)
                .bind(id)
                .bind(&name)
                .bind(&storage_key)
                .bind(&record_time)
                .execute(&pool)
                .await.map_err(|e| {
                    println!("error in create-note {}", e);
                    (StatusCode::INTERNAL_SERVER_ERROR, e.to_string())})?;
                    
            let video =  Video {
                id: video_id,
                filename,
                storage_key,
                record_time
            };

            videos.push(video)
        }
        
        Ok(Json(videos))
}



#[axum::debug_handler]
pub async fn get_thubmnail(Path((case_id, video_id)): Path<(uuid::Uuid, uuid::Uuid)>)->Result<impl IntoResponse, (StatusCode, String)>{
    let bytes = fs::read(format!("{case_id}/videos/{video_id}/thumbnail.jpg")).await
    .map_err(|e| {
        println!("{}", e);
        (StatusCode::NOT_FOUND, e.to_string())
    })?;

    Ok((
        [(header::CONTENT_TYPE, "image/jpeg")],
        bytes
    ))
}

#[axum::debug_handler]
pub async fn stream_video(Path((case_id, video_id)): Path<(uuid::Uuid, uuid::Uuid)>, request: Request<Body>)->Result<Response, (StatusCode, String)>{
    let path = format!("{case_id}/videos/{video_id}/timestamped.mp4");
    let byte = tower_http::services::ServeFile::new(path).oneshot(request)
    .await.map_err(|e| {
        println!("{}", e);
        (StatusCode::INTERNAL_SERVER_ERROR, e.to_string())
    });

    Ok(byte.into_response())
    

}


#[derive(Deserialize, Serialize, Debug)]
pub struct RenameVideoPayload {
    name: String
}



#[axum::debug_handler]
pub async fn rename_video(
    State(pool): State<PgPool>,
    Path(video_id): Path<uuid::Uuid>, 
    Json(payload): Json<RenameVideoPayload>)
->Result<(), (StatusCode, String)>{
    let sql_query = include_str!("sql_commands/update_video_name.sql");
    println!("{}", payload.name);
    sqlx::query(sql_query)
        .bind(payload.name)
        .bind(&video_id)
        .execute(&pool)
        .await.map_err(|e| {
            println!("error in save screenshot: {}", e);
            (StatusCode::INTERNAL_SERVER_ERROR, e.to_string())})?;
    Ok(())
}

// mingjie.lin@ucf.edu
// diana.poulalion@ucf.edu
pub async fn delete_video(
    State(pool): State<PgPool>,
    Path(video_id): Path<uuid::Uuid>, )
    ->Result<StatusCode, (StatusCode, String)>{
        println!("deleting video");
        let sql_query = include_str!("sql_commands/delete_video.sql");
        sqlx::query(sql_query)
        .bind(&video_id)
        .execute(&pool)
        .await.map_err(|e| {
            println!("error in save screenshot: {}", e);
            (StatusCode::INTERNAL_SERVER_ERROR, e.to_string())})?;
        
        Ok(StatusCode::ACCEPTED)
}