use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq, Default)]
pub enum Language {
    #[default]
    #[serde(rename = "auto")]
    Auto,
    #[serde(rename = "en")]
    En,
    #[serde(rename = "pt-BR")]
    PtBr,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ResolvedLocale {
    En,
    PtBr,
}

pub fn resolve_locale(lang: Language) -> ResolvedLocale {
    match lang {
        Language::En => ResolvedLocale::En,
        Language::PtBr => ResolvedLocale::PtBr,
        Language::Auto => {
            for key in ["LC_ALL", "LC_MESSAGES", "LANG"] {
                if let Ok(val) = std::env::var(key) {
                    let lower = val.to_lowercase();
                    if lower.starts_with("pt") {
                        return ResolvedLocale::PtBr;
                    }
                    if !lower.is_empty() && lower != "c" && lower != "posix" {
                        return ResolvedLocale::En;
                    }
                }
            }
            ResolvedLocale::En
        }
    }
}

pub fn phase_label(locale: ResolvedLocale, is_work: bool, is_short: bool) -> &'static str {
    match (locale, is_work, is_short) {
        (ResolvedLocale::PtBr, true, _) => "Foco",
        (ResolvedLocale::PtBr, false, true) => "Pausa curta",
        (ResolvedLocale::PtBr, false, false) => "Pausa longa",
        (ResolvedLocale::En, true, _) => "Focus",
        (ResolvedLocale::En, false, true) => "Short Break",
        (ResolvedLocale::En, false, false) => "Long Break",
    }
}

pub fn phase_notification_body(
    locale: ResolvedLocale,
    is_work: bool,
    is_short: bool,
    completed_task: Option<&str>,
) -> String {
    let base = match (locale, is_work, is_short) {
        (ResolvedLocale::PtBr, true, _) => "Soneca encerrada — seu gatinho está pronto para focar!",
        (ResolvedLocale::PtBr, false, true) => "Bom trabalho! Hora de esticar as patinhas.",
        (ResolvedLocale::PtBr, false, false) => "Rodada completa! Hora de uma soneca longa.",
        (ResolvedLocale::En, true, _) => "Nap's over — your cat is ready to focus!",
        (ResolvedLocale::En, false, true) => "Purr-fect! Time for a short break.",
        (ResolvedLocale::En, false, false) => "All rounds done! Time for a long catnap.",
    };

    if let Some(title) = completed_task {
        match locale {
            ResolvedLocale::PtBr => format!("{base}\nTarefa concluída: {title}"),
            ResolvedLocale::En => format!("{base}\nTask completed: {title}"),
        }
    } else {
        base.to_string()
    }
}

pub fn test_notification_body(locale: ResolvedLocale) -> &'static str {
    match locale {
        ResolvedLocale::PtBr => "Miau! As notificações estão funcionando.",
        ResolvedLocale::En => "Meow! Notifications are working.",
    }
}

pub struct TrayStrings {
    pub play: &'static str,
    pub pause: &'static str,
    pub reset: &'static str,
    pub skip: &'static str,
    pub show_hide: &'static str,
    pub quit: &'static str,
}

pub fn tray_strings(locale: ResolvedLocale) -> TrayStrings {
    match locale {
        ResolvedLocale::PtBr => TrayStrings {
            play: "Iniciar",
            pause: "Pausar",
            reset: "Reiniciar",
            skip: "Pular rodada",
            show_hide: "Mostrar / Ocultar",
            quit: "Sair",
        },
        ResolvedLocale::En => TrayStrings {
            play: "Play",
            pause: "Pause",
            reset: "Reset",
            skip: "Skip Round",
            show_hide: "Show / Hide",
            quit: "Quit",
        },
    }
}
