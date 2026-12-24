use crate::timer::TimerType;
use rodio::{Decoder, DeviceSinkBuilder, Player};
use std::io::Cursor;

const WORK_MEOW: &[u8] = include_bytes!("../../src/assets/sounds/workMeow.mp3");
const SHORT_BREAK_MEOW: &[u8] = include_bytes!("../../src/assets/sounds/shortBreakMeow.mp3");
const LONG_BREAK_MEOW: &[u8] = include_bytes!("../../src/assets/sounds/longBreakMeow.mp3");

pub fn play_phase_sound(phase: TimerType, volume: f64) {
    if !volume.is_finite() || volume <= 0.0 {
        return;
    }

    let bytes: &'static [u8] = match phase {
        TimerType::Work => WORK_MEOW,
        TimerType::ShortBreak => SHORT_BREAK_MEOW,
        TimerType::LongBreak => LONG_BREAK_MEOW,
    };
    let clamped_volume = volume.clamp(0.0, 1.0) as f32;

    std::thread::spawn(move || {
        let mut handle = match DeviceSinkBuilder::open_default_sink() {
            Ok(h) => h,
            Err(err) => {
                log::warn!("Failed to open default audio output: {err}");
                return;
            }
        };
        handle.log_on_drop(false);

        let source = match Decoder::new(Cursor::new(bytes)) {
            Ok(src) => src,
            Err(err) => {
                log::warn!("Failed to decode audio asset: {err}");
                return;
            }
        };

        let player = Player::connect_new(handle.mixer());
        player.set_volume(clamped_volume);
        player.append(source);
        player.sleep_until_end();
    });
}
