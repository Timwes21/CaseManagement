use std::time::Duration;

use axum::{Json, Router, extract::DefaultBodyLimit, http::StatusCode, routing::{delete, get, patch, post}};
use tower_http::cors::{Any, CorsLayer};
use sqlx::PgPool;
mod routes;
mod DataModels;
use crate::routes::{
    case_route::{get_cases, add_case, get_case}, 
    notes_route::{create_note, delete_note, edit_note},
    video_route::{get_thubmnail, save_video, stream_video, rename_video, delete_video},
    screenshot_route::{save_screenshot, get_screenshot, get_video_screenshot_list}
};



#[tokio::main]
async fn main() {
    let frontend = "http://localhost:5173/";

    let postrgres_url: &str = "postgresql://postgres:MvMHlhBETsulMTsHBKInbmyqHZasoUcy@mainline.proxy.rlwy.net:13203/railway";

    let pool = sqlx::postgres::PgPoolOptions::new()
        .max_connections(5)
        .min_connections(1)
        .acquire_timeout(Duration::from_secs(30))
        .idle_timeout(Duration::from_secs(60 * 5))
        .max_lifetime(Duration::from_secs(1800))
        .test_before_acquire(true)
        .connect(postrgres_url)
        .await.unwrap();
    
    let cor: CorsLayer = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods([
            axum::http::Method::GET,
            axum::http::Method::POST,
            axum::http::Method::PUT,
            axum::http::Method::DELETE,
            axum::http::Method::PATCH
        ]).allow_headers(Any);

    

    println!("Hello, world!");

    let app: Router = Router::new()
            .route("/", get(home))
            .route("/case/create-case", post(add_case))
            .route("/case/get-cases", get(get_cases))
            .route("/case/{id}", get(get_case))
            .route("/notes/create-note/{id}", post(create_note))
            .route("/notes/delete-note/{id}", get(delete_note))
            .route("/notes/edit-note/{id}", post(edit_note))
            .route("/videos/save-video/{id}", post(save_video))
            .route("/videos/get-thumbnail/{case_id}/{video_id}", get(get_thubmnail))
            .route("/videos/stream/{case_id}/{video_id}", get(stream_video))
            .route("/videos/rename/{video_id}", patch(rename_video))
            .route("/videos/delete/{video_id}", delete(delete_video))
            .route("/screenshot/save/{case_id}/{video_id}/{video_name}", post(save_screenshot))
            .route("/screenshot/get/{case_id}/{screenshot_id}", get(get_screenshot))
            .route("/screenshot/video/get/{video_id}", get(get_video_screenshot_list))
            .with_state(pool)
            .layer(cor)
            .layer(DefaultBodyLimit::max(1024 * 1024 * 1024));


    let listener = tokio::net::TcpListener::
            bind("127.0.0.1:3000")
            .await
            .unwrap();

    axum::serve(listener, app).await.unwrap();


}



async fn home() -> &'static str{
    "Working"
    
}


