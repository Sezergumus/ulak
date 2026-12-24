use anyhow::{Result, ensure};
use clap::{Parser, Subcommand};
use std::{collections::BTreeSet, path::PathBuf};
use ulak_core::model::{Audience, Remote};
use ulak_local::Request;

#[derive(Parser)]
#[command(about = "Manage the running Ulak desktop through current-user-only local IPC")]
struct Arguments {
    #[arg(long)]
    data: Option<PathBuf>,
    #[command(subcommand)]
    command: Command,
}
#[derive(Subcommand)]
enum Command {
    Status,
    Share {
        source: PathBuf,
        #[arg(long, conflicts_with = "device")]
        lan: bool,
        #[arg(long, allow_hyphen_values = true)]
        device: Vec<String>,
    },
    Remove {
        #[arg(allow_hyphen_values = true)]
        share: String,
    },
    List {
        #[arg(long)]
        remote: PathBuf,
        #[arg(long, allow_hyphen_values = true)]
        share: Option<String>,
        #[arg(long, allow_hyphen_values = true)]
        entry: Option<String>,
        #[arg(long, allow_hyphen_values = true)]
        cursor: Option<String>,
    },
    Download {
        #[arg(long)]
        remote: PathBuf,
        #[arg(long, allow_hyphen_values = true)]
        share: String,
        #[arg(long, allow_hyphen_values = true)]
        entry: String,
        #[arg(long)]
        destination: PathBuf,
    },
    DownloadFolder {
        #[arg(long)]
        remote: PathBuf,
        #[arg(long, allow_hyphen_values = true)]
        share: String,
        #[arg(long, allow_hyphen_values = true)]
        entry: Option<String>,
        #[arg(long)]
        destination: PathBuf,
    },
    Resume {
        #[arg(allow_hyphen_values = true)]
        transfer: String,
    },
    Cancel {
        #[arg(allow_hyphen_values = true)]
        transfer: String,
    },
}
fn remote(path: &PathBuf) -> Result<Remote> {
    ensure!(
        std::fs::metadata(path)?.len() <= 64 * 1024,
        "Descriptor too large"
    );
    Ok(serde_json::from_reader(std::fs::File::open(path)?)?)
}
#[tokio::main]
async fn main() -> Result<()> {
    let arguments = Arguments::parse();
    let directory = arguments.data.unwrap_or(ulak_local::data_directory()?);
    let request = match arguments.command {
        Command::Status => Request::Snapshot,
        Command::Share {
            source,
            lan,
            device,
        } => Request::Share {
            source: std::fs::canonicalize(source)?,
            audience: if lan {
                Audience::Lan
            } else if device.is_empty() {
                Audience::Private
            } else {
                Audience::Devices {
                    devices: device.into_iter().collect::<BTreeSet<_>>(),
                }
            },
        },
        Command::Remove { share } => Request::Remove { share },
        Command::List {
            remote: path,
            share,
            entry,
            cursor,
        } => Request::List {
            remote: remote(&path)?,
            share,
            entry,
            cursor,
        },
        Command::Download {
            remote: path,
            share,
            entry,
            destination,
        } => Request::Download {
            remote: remote(&path)?,
            share,
            entry,
            destination: std::path::absolute(destination)?,
        },
        Command::DownloadFolder {
            remote: path,
            share,
            entry,
            destination,
        } => Request::Folder {
            remote: remote(&path)?,
            share,
            entry,
            destination: std::path::absolute(destination)?,
        },
        Command::Resume { transfer } => Request::Resume { transfer },
        Command::Cancel { transfer } => Request::Cancel { transfer },
    };
    #[cfg(windows)]
    println!(
        "{}",
        serde_json::to_string_pretty(&ulak_local::connect(&directory, request).await?)?
    );
    #[cfg(not(windows))]
    {
        let _ = (directory, request);
        anyhow::bail!("Local CLI IPC requires Windows");
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    // Generated identifiers are base64url, so any of them may begin with a hyphen.
    const ID: &str = "-hAb_9";

    #[test]
    fn identifiers_may_begin_with_a_hyphen() {
        for id in [ID, "-a", "--x", "-1"] {
            for command in ["remove", "resume", "cancel"] {
                let parsed = Arguments::try_parse_from(["ulak", command, id]).unwrap();
                let (Command::Remove { share: value }
                | Command::Resume { transfer: value }
                | Command::Cancel { transfer: value }) = parsed.command
                else {
                    panic!("unexpected command");
                };
                assert_eq!(value, id);
            }
            let parsed = Arguments::try_parse_from([
                "ulak",
                "download",
                "--remote",
                "r.json",
                "--share",
                id,
                "--entry",
                id,
                "--destination",
                "out",
            ])
            .unwrap();
            let Command::Download { share, entry, .. } = parsed.command else {
                panic!("unexpected command");
            };
            assert_eq!((share.as_str(), entry.as_str()), (id, id));
        }
    }

    #[test]
    fn list_folder_and_device_identifiers_may_begin_with_a_hyphen() {
        for arguments in [
            vec!["ulak", "share", "a.txt", "--device", ID, "--device", ID],
            vec![
                "ulak", "list", "--remote", "r", "--share", ID, "--entry", ID, "--cursor", ID,
            ],
            vec![
                "ulak",
                "download-folder",
                "--remote",
                "r",
                "--share",
                ID,
                "--entry",
                ID,
                "--destination",
                "out",
            ],
        ] {
            Arguments::try_parse_from(arguments).unwrap();
        }
    }
}
