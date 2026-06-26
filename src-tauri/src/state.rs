use serde::{Deserialize, Serialize};
use std::sync::Mutex;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum ShutdownMode {
    Timer,
    Scheduled,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ShutdownStatus {
    pub active: bool,
    pub mode: Option<ShutdownMode>,
    pub target_timestamp_ms: Option<u64>,
    pub remaining_seconds: Option<i64>,
}

impl ShutdownStatus {
    pub fn idle() -> Self {
        Self {
            active: false,
            mode: None,
            target_timestamp_ms: None,
            remaining_seconds: None,
        }
    }
}

pub struct AppState {
    pub shutdown: Mutex<ShutdownStatus>,
    pub notif_5min_sent: Mutex<bool>,
    pub notif_1min_sent: Mutex<bool>,
}

impl AppState {
    pub fn new() -> Self {
        Self {
            shutdown: Mutex::new(ShutdownStatus::idle()),
            notif_5min_sent: Mutex::new(false),
            notif_1min_sent: Mutex::new(false),
        }
    }
}
